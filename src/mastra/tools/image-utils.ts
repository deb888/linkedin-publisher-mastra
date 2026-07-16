// Verified working Unsplash photo IDs (w=800 endpoint)
const IMAGE_CATALOG: Record<string, { id: string; alt: string }[]> = {
  'ai': [
    { id: '1677442136019-21780ecad995', alt: 'AI brain concept' },
    { id: '1485827404703-89b55fcc595e', alt: 'Robot AI agent' },
    { id: '1504639725590-34d0984388bd', alt: 'Programming code' },
  ],
  'agents': [
    { id: '1485827404703-89b55fcc595e', alt: 'Robot AI agent' },
    { id: '1518770660439-4636190af475', alt: 'Circuit board technology' },
    { id: '1504639725590-34d0984388bd', alt: 'Programming code' },
  ],
  'mcp': [
    { id: '1518770660439-4636190af475', alt: 'Network circuit board' },
    { id: '1451187580459-43490279c0fa', alt: 'Digital world network' },
  ],
  'llm': [
    { id: '1451187580459-43490279c0fa', alt: 'Digital world network' },
    { id: '1485827404703-89b55fcc595e', alt: 'AI robot concept' },
  ],
  'devops': [
    { id: '1518770660439-4636190af475', alt: 'Technology infrastructure' },
    { id: '1504639725590-34d0984388bd', alt: 'Programming code' },
  ],
  'havoktrade': [
    { id: '1473341308589-31f40200e85b', alt: 'Energy trading dashboard' },
    { id: '1518770660439-4636190af475', alt: 'Circuit board technology' },
    { id: '1504639725590-34d0984388bd', alt: 'Programming code' },
  ],
  'energy': [
    { id: '1473341308589-31f40200e85b', alt: 'Energy trading' },
    { id: '1518770660439-4636190af475', alt: 'Circuit board energy grid' },
    { id: '1504639725590-34d0984388bd', alt: 'Programming for energy' },
  ],
  'market': [
    { id: '1473341308589-31f40200e85b', alt: 'Market trading' },
    { id: '1611974788595-6e3e73a1b1e7', alt: 'Data charts' },
  ],
  'default': [
    { id: '1677442136019-21780ecad995', alt: 'AI concept' },
    { id: '1485827404703-89b55fcc595e', alt: 'Technology' },
    { id: '1504639725590-34d0984388bd', alt: 'Programming' },
  ],
};

function pickImage(topic: string): { id: string; alt: string } {
  const lower = topic.toLowerCase();
  for (const [keyword, images] of Object.entries(IMAGE_CATALOG)) {
    if (keyword !== 'default' && lower.includes(keyword)) {
      return images[Math.floor(Math.random() * images.length)];
    }
  }
  const defaults = IMAGE_CATALOG['default'];
  return defaults[Math.floor(Math.random() * defaults.length)];
}

export async function getImageUrl(topic: string): Promise<{
  url: string;
  alt: string;
}> {
  const image = pickImage(topic);
  return {
    url: `https://images.unsplash.com/photo-${image.id}?w=800&fit=max&auto=format`,
    alt: image.alt,
  };
}

export async function uploadImageToLinkedIn(
  imageUrl: string,
  token: string,
): Promise<string> {
  // Step 1: Register image upload with LinkedIn
  const registerResp = await fetch(
    'https://api.linkedin.com/rest/images?action=initializeUpload',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'X-Restli-Protocol-Version': '2.0.0',
        'LinkedIn-Version': '202606',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        initializeUploadRequest: {
          owner: process.env.LINKEDIN_USER_URN,
        },
      }),
    },
  );

  if (!registerResp.ok) {
    const errorBody = await registerResp.text().catch(() => 'unknown');
    throw new Error(
      `LinkedIn image register error (${registerResp.status}): ${errorBody}`,
    );
  }

    const registerData = (await registerResp.json()) as {
    value?: {
      uploadUrl?: string;
      image?: string;
    };
  };

  const uploadUrl = registerData?.value?.uploadUrl;
  const imageUrn = registerData?.value?.image;

  if (!uploadUrl || !imageUrn) {
    throw new Error(
      `LinkedIn image register missing uploadUrl or image URN: ${JSON.stringify(registerData)}`,
    );
  }

  // Step 2: Download the image
  const imageResp = await fetch(imageUrl);
  if (!imageResp.ok) {
    throw new Error(`Failed to download image: ${imageResp.status}`);
  }
  const imageBuffer = await imageResp.arrayBuffer();

  // Step 3: Upload binary to LinkedIn
  const uploadResp = await fetch(uploadUrl, {
    method: 'PUT',
    body: imageBuffer,
    headers: {
      'Content-Type': 'image/jpeg',
    },
  });

  if (!uploadResp.ok) {
    const errorBody = await uploadResp.text().catch(() => 'unknown');
    throw new Error(
      `LinkedIn image upload error (${uploadResp.status}): ${errorBody}`,
    );
  }

  return imageUrn;
}
