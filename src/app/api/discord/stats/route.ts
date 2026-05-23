import { NextResponse } from 'next/server';

export async function GET() {
    const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
    const GUILD_ID = process.env.DISCORD_GUILD_ID;

    if (!BOT_TOKEN || !GUILD_ID) {
        return NextResponse.json({ error: 'Missing environment variables' }, { status: 500 });
    }

    try {
        const guildRes = await fetch(`https://discord.com/api/v10/guilds/${GUILD_ID}?with_counts=true`, {
            headers: {
                Authorization: `Bot ${BOT_TOKEN}`
            },
            next: { revalidate: 60 } // Cache for 60 seconds
        });
        const guildData = await guildRes.json();

        const channelsRes = await fetch(`https://discord.com/api/v10/guilds/${GUILD_ID}/channels`, {
            headers: {
                Authorization: `Bot ${BOT_TOKEN}`
            },
            next: { revalidate: 60 }
        });
        const channelsData = await channelsRes.json();

        const rolesRes = await fetch(`https://discord.com/api/v10/guilds/${GUILD_ID}/roles`, {
            headers: {
                Authorization: `Bot ${BOT_TOKEN}`
            },
            next: { revalidate: 60 }
        });
        const rolesData = await rolesRes.json();

        if (guildData.message) {
            return NextResponse.json({ error: guildData.message }, { status: 400 });
        }

        return NextResponse.json({
            name: guildData.name,
            icon: guildData.icon ? `https://cdn.discordapp.com/icons/${GUILD_ID}/${guildData.icon}.png` : null,
            approximate_member_count: guildData.approximate_member_count,
            approximate_presence_count: guildData.approximate_presence_count,
            channel_count: Array.isArray(channelsData) ? channelsData.length : 0,
            role_count: Array.isArray(rolesData) ? rolesData.length : 0,
            text_channels: Array.isArray(channelsData) ? channelsData.filter((c: any) => c.type === 0).map((c: any) => ({ id: c.id, name: c.name })) : []
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
