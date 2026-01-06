export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    // Get the webhook URL from environment variables
    const webhookUrl = process.env.DISCORD_WEBHOOK_URL;

    if (!webhookUrl) {
        console.error('DISCORD_WEBHOOK_URL is not defined');
        return res.status(500).json({ error: 'Server configuration error' });
    }

    const { username, scriptName, rating, comment, starsVisual } = req.body;

    // Validate inputs basic
    if (!username || !scriptName || !rating || !comment) {
        return res.status(400).json({ error: 'Missing fields' });
    }

    const payload = {
        username: "Script Reviews",
        embeds: [{
            title: `New Review for ${scriptName}`,
            color: 16761095, // Yellow/Gold color
            fields: [
                {
                    name: "User",
                    value: username,
                    inline: true
                },
                {
                    name: "Rating",
                    value: `${starsVisual} (${rating}/5)`,
                    inline: true
                },
                {
                    name: "Comment",
                    value: comment
                }
            ],
            footer: {
                text: "Fatality Reviews"
            },
            timestamp: new Date().toISOString()
        }]
    };

    try {
        const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            return res.status(200).json({ success: true });
        } else {
            console.error('Discord webhook failed:', response.status, response.statusText);
            return res.status(500).json({ error: 'Failed to send to Discord' });
        }
    } catch (error) {
        console.error('Error sending review:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}