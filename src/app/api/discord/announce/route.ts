import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
    
    if (!BOT_TOKEN) {
        return NextResponse.json({ error: 'Missing environment variables' }, { status: 500 });
    }

    try {
        const body = await req.json();
        const { channelId, message } = body;

        if (!channelId || !message) {
            return NextResponse.json({ error: 'Missing channelId or message' }, { status: 400 });
        }

        const res = await fetch(`https://discord.com/api/v10/channels/${channelId}/messages`, {
            method: 'POST',
            headers: {
                'Authorization': `Bot ${BOT_TOKEN}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ content: message })
        });

        const data = await res.json();
        if (!res.ok) {
            return NextResponse.json({ error: data.message || 'Failed to send message' }, { status: res.status });
        }

        return NextResponse.json({ success: true, data });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
