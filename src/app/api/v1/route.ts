import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { analyzeSalon, analyzeClient } from '@/lib/intelligence';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

function getSupabase(token?: string) {
  if (token) {
    return createClient(supabaseUrl, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '', {
      global: { headers: { Authorization: `Bearer ${token}` } }
    });
  }
  return createClient(supabaseUrl, serviceKey);
}

function getToken(req: NextRequest): string | undefined {
  return req.headers.get('authorization')?.replace('Bearer ', '');
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const resource = searchParams.get('resource');
  const token = getToken(req);
  const sb = getSupabase(token);

  // Get user
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // Get salon
  const { data: salon } = await sb.from('salons').select('*').eq('user_id', user.id).single();
  if (!salon) return NextResponse.json({ error: 'No salon found' }, { status: 404 });

  switch (resource) {
    case 'salon':
      return NextResponse.json(salon);
    
    case 'clients': {
      const { data } = await sb.from('clients').select('*').eq('salon_id', salon.id).order('name');
      return NextResponse.json(data || []);
    }
    
    case 'services': {
      const { data } = await sb.from('services').select('*').eq('salon_id', salon.id).order('name');
      return NextResponse.json(data || []);
    }
    
    case 'appointments': {
      const { data } = await sb.from('appointments').select('*, clients(name), services(name, price)')
        .eq('salon_id', salon.id).order('scheduled_at', { ascending: false }).limit(500);
      return NextResponse.json(data || []);
    }

    case 'intelligence': {
      const { data: appointments } = await sb.from('appointments').select('*')
        .eq('salon_id', salon.id).order('scheduled_at', { ascending: false }).limit(1000);
      const { data: clients } = await sb.from('clients').select('id, name').eq('salon_id', salon.id);
      
      const clientMap = new Map<string, string>();
      (clients || []).forEach(c => clientMap.set(c.id, c.name));
      
      const intelligence = analyzeSalon(appointments || [], clientMap);
      return NextResponse.json(intelligence);
    }

    case 'client-intelligence': {
      const clientId = searchParams.get('clientId');
      if (!clientId) return NextResponse.json({ error: 'clientId required' }, { status: 400 });
      
      const { data: client } = await sb.from('clients').select('*').eq('id', clientId).eq('salon_id', salon.id).single();
      if (!client) return NextResponse.json({ error: 'Client not found' }, { status: 404 });
      
      const { data: appointments } = await sb.from('appointments').select('*')
        .eq('client_id', clientId).eq('salon_id', salon.id).order('scheduled_at', { ascending: false });
      
      const stats = analyzeClient(client.name, clientId, appointments || []);
      return NextResponse.json(stats);
    }

    default:
      return NextResponse.json({ error: 'Unknown resource' }, { status: 400 });
  }
}

export async function POST(req: NextRequest) {
  const token = getToken(req);
  const sb = getSupabase(token);
  const body = await req.json();
  const resource = body.resource;

  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let salon = (await sb.from('salons').select('*').eq('user_id', user.id).single()).data;
  
  // Auto-create salon on first use
  if (!salon && resource === 'salon') {
    const { data, error } = await sb.from('salons').insert({ user_id: user.id, name: body.name || 'My Salon' }).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json(data);
  }
  if (!salon) return NextResponse.json({ error: 'Create a salon first' }, { status: 400 });

  switch (resource) {
    case 'client': {
      const { data, error } = await sb.from('clients').insert({
        salon_id: salon.id, name: body.name, email: body.email, phone: body.phone, notes: body.notes
      }).select().single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json(data);
    }

    case 'service': {
      const { data, error } = await sb.from('services').insert({
        salon_id: salon.id, name: body.name, duration_min: body.duration_min || 60, price: body.price || 0
      }).select().single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json(data);
    }

    case 'appointment': {
      const { data, error } = await sb.from('appointments').insert({
        salon_id: salon.id, client_id: body.client_id, service_id: body.service_id,
        scheduled_at: body.scheduled_at, status: body.status || 'booked',
        revenue: body.revenue || 0, notes: body.notes
      }).select().single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json(data);
    }

    default:
      return NextResponse.json({ error: 'Unknown resource' }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const token = getToken(req);
  const sb = getSupabase(token);
  const body = await req.json();

  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: salon } = await sb.from('salons').select('*').eq('user_id', user.id).single();
  if (!salon) return NextResponse.json({ error: 'No salon' }, { status: 404 });

  switch (body.resource) {
    case 'appointment': {
      const updates: Record<string, unknown> = {};
      if (body.status) updates.status = body.status;
      if (body.notes !== undefined) updates.notes = body.notes;
      if (body.revenue !== undefined) updates.revenue = body.revenue;
      
      const { data, error } = await sb.from('appointments')
        .update(updates).eq('id', body.id).eq('salon_id', salon.id).select().single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json(data);
    }

    case 'client': {
      const updates: Record<string, unknown> = {};
      if (body.name) updates.name = body.name;
      if (body.email !== undefined) updates.email = body.email;
      if (body.phone !== undefined) updates.phone = body.phone;
      if (body.notes !== undefined) updates.notes = body.notes;
      
      const { data, error } = await sb.from('clients')
        .update(updates).eq('id', body.id).eq('salon_id', salon.id).select().single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json(data);
    }

    default:
      return NextResponse.json({ error: 'Unknown resource' }, { status: 400 });
  }
}
