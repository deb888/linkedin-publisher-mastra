import 'dotenv/config';
import sharp from 'sharp';
import { uploadImageToLinkedIn } from '../src/mastra/tools/image-utils.js';

interface GitHubProfile {
  name: string;
  login: string;
  bio: string;
  avatar_url: string;
  followers: number;
  public_repos: number;
  html_url: string;
}

interface Repo {
  name: string;
  description: string;
  stargazers_count: number;
  language: string;
  html_url: string;
}

async function fetchProfile(): Promise<{ profile: GitHubProfile; repos: Repo[] }> {
  const [profileResp, reposResp] = await Promise.all([
    fetch('https://api.github.com/users/deb888'),
    fetch('https://api.github.com/users/deb888/repos?sort=stars&per_page=5&type=owner'),
  ]);

  const profile = (await profileResp.json()) as GitHubProfile;
  const repos = (await reposResp.json()) as Repo[];

  return { profile, repos };
}

function generateProfileSvg(profile: GitHubProfile, repos: Repo[]): string {
  const avatarUrl = profile.avatar_url;

  // Stats calculations
  const totalStars = repos.reduce((s, r) => s + r.stargazers_count, 0);
  const topLang = repos
    .map(r => r.language)
    .filter(Boolean)
    .reduce<Record<string, number>>((acc, l) => {
      acc[l!] = (acc[l!] || 0) + 1;
      return acc;
    }, {});
  const topLangName = Object.entries(topLang).sort((a, b) => b[1] - a[1])[0]?.[0] || 'TypeScript';

  const repoRows = repos
    .map(
      (r, i) => `
    <g transform="translate(0, ${290 + i * 44})">
      <rect x="0" y="0" width="680" height="38" rx="4" fill="rgba(0,255,231,0.03)" stroke="rgba(0,255,231,0.08)" stroke-width="0.5"/>
      <text x="14" y="24" font-family="JetBrains Mono, monospace" font-size="12" fill="#00FFE7">${r.name}</text>
      <text x="520" y="24" font-family="JetBrains Mono, monospace" font-size="11" fill="#5A5A6E">${r.language || ''}</text>
      <text x="630" y="24" font-family="JetBrains Mono, monospace" font-size="11" fill="#FFBE0B">★ ${r.stargazers_count}</text>
    </g>`,
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="560" viewBox="0 0 800 560">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#0A0A0F"/>
      <stop offset="100%" style="stop-color:#0F0F1A"/>
    </linearGradient>
    <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#00FFE7"/>
      <stop offset="100%" style="stop-color:#FF006E"/>
    </linearGradient>
    <linearGradient id="glow" x1="50%" y1="0%" x2="50%" y2="100%">
      <stop offset="0%" style="stop-color:rgba(0,255,231,0.08)"/>
      <stop offset="100%" style="stop-color:rgba(255,0,110,0.04)"/>
    </linearGradient>
    <clipPath id="avatarClip">
      <circle cx="80" cy="85" r="42"/>
    </clipPath>
    <filter id="neonGlow">
      <feGaussianBlur stdDeviation="2" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="800" height="560" rx="12" fill="url(#bg)"/>

  <!-- Glow overlay -->
  <rect x="0" y="0" width="800" height="300" rx="12" fill="url(#glow)" opacity="0.5"/>

  <!-- Scanline overlay -->
  <rect width="800" height="560" fill="url(#scanline)" opacity="0.03" style="display:none"/>

  <!-- Border -->
  <rect x="1" y="1" width="798" height="558" rx="12" fill="none" stroke="rgba(0,255,231,0.12)" stroke-width="1"/>

  <!-- Corner brackets -->
  <path d="M20 50 L20 20 L50 20" stroke="#00FFE7" stroke-width="1.5" fill="none" opacity="0.3"/>
  <path d="M780 50 L780 20 L750 20" stroke="#FF006E" stroke-width="1.5" fill="none" opacity="0.3"/>
  <path d="M20 510 L20 540 L50 540" stroke="#00FFE7" stroke-width="1.5" fill="none" opacity="0.3"/>
  <path d="M780 510 L780 540 L750 540" stroke="#FF006E" stroke-width="1.5" fill="none" opacity="0.3"/>

  <!-- Badge -->
  <rect x="320" y="18" width="160" height="22" rx="3" fill="rgba(0,255,231,0.04)" stroke="rgba(0,255,231,0.12)" stroke-width="0.5"/>
  <circle cx="336" cy="29" r="3" fill="#00FFE7" filter="url(#neonGlow)"/>
  <text x="346" y="33" font-family="JetBrains Mono, monospace" font-size="9" fill="#00FFE7" letter-spacing="2">SYSTEM ONLINE</text>

  <!-- Avatar -->
  <circle cx="80" cy="85" r="45" fill="rgba(0,255,231,0.08)" stroke="rgba(0,255,231,0.2)" stroke-width="1"/>
  <image href="${avatarUrl}" x="36" y="41" width="88" height="88" clip-path="url(#avatarClip)"/>

  <!-- Name & handle -->
  <text x="142" y="76" font-family="Orbitron, monospace" font-size="20" font-weight="900" fill="#E8E8EE" letter-spacing="1">${profile.name?.replace(/\(.*\)/, '').trim() || 'Bruce Deb'}</text>
  <text x="142" y="100" font-family="JetBrains Mono, monospace" font-size="13" fill="#5A5A6E">
    <tspan fill="#00FFE7">$</tspan> deb888
    <tspan fill="#5A5A6E" font-size="11"> · github.com/deb888</tspan>
  </text>

  <!-- Stats row -->
  <g transform="translate(142, 126)">
    <rect x="0" y="0" width="80" height="36" rx="3" fill="rgba(255,255,255,0.02)" stroke="rgba(0,255,231,0.06)" stroke-width="0.5"/>
    <text x="14" y="15" font-family="Orbitron, monospace" font-size="14" font-weight="700" fill="url(#accent)" filter="url(#neonGlow)">${totalStars}</text>
    <text x="14" y="29" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E" letter-spacing="1">STARS</text>

    <rect x="90" y="0" width="80" height="36" rx="3" fill="rgba(255,255,255,0.02)" stroke="rgba(0,255,231,0.06)" stroke-width="0.5"/>
    <text x="104" y="15" font-family="Orbitron, monospace" font-size="14" font-weight="700" fill="#00FFE7" filter="url(#neonGlow)">${profile.public_repos}</text>
    <text x="104" y="29" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E" letter-spacing="1">REPOS</text>

    <rect x="180" y="0" width="80" height="36" rx="3" fill="rgba(255,255,255,0.02)" stroke="rgba(0,255,231,0.06)" stroke-width="0.5"/>
    <text x="194" y="15" font-family="Orbitron, monospace" font-size="14" font-weight="700" fill="#FF006E" filter="url(#neonGlow)">${profile.followers}</text>
    <text x="194" y="29" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E" letter-spacing="1">FOLLOWERS</text>

    <rect x="270" y="0" width="100" height="36" rx="3" fill="rgba(255,255,255,0.02)" stroke="rgba(0,255,231,0.06)" stroke-width="0.5"/>
    <text x="284" y="15" font-family="Orbitron, monospace" font-size="14" font-weight="700" fill="#FFBE0B" filter="url(#neonGlow)">${topLangName}</text>
    <text x="284" y="29" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E" letter-spacing="1">TOP LANG</text>
  </g>

  <!-- Divider -->
  <line x1="40" y1="190" x2="760" y2="190" stroke="rgba(0,255,231,0.06)" stroke-width="0.5"/>

  <!-- Section title -->
  <text x="40" y="218" font-family="JetBrains Mono, monospace" font-size="10" fill="#00FFE7" letter-spacing="2">
    <tspan fill="#FF006E" font-size="12">◆</tspan>  FEATURED REPOSITORIES
  </text>

  <!-- Repo rows -->
  ${repoRows}

  <!-- AI tagline -->
  <text x="400" y="538" font-family="JetBrains Mono, monospace" font-size="8" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">
    github.com/deb888 · AI Developer · Fullstack Architect · AI DevOps
  </text>
</svg>`;
}

async function generatePostContent(profile: GitHubProfile, repos: Repo[]): Promise<string> {
  const topRepos = repos.slice(0, 3).map(r => `• ${r.name}${r.description ? ` — ${r.description.replace(/[:].*$/, '').slice(0, 60)}` : ''}`).join('\n');
  const totalStars = repos.reduce((s, r) => s + r.stargazers_count, 0);

  return `Just redesigned my GitHub presence — and I'm pretty stoked about how it turned out. 🔥

A full neon-cyber overhaul with:
• AI-generated banners and competency matrix visuals
• Mermaid-powered skill architecture diagrams
• Collapsible neural-stack toolbox sections
• Real-time coding stats and TRENDING NOW 2026 feed
• Three.js particle nebula + Framer Motion glitch effects

The stack driving it:
${topRepos}

Full walkthrough → github.com/deb888

What does YOUR GitHub profile say about you? Drop a link — I'd love to see it. 👇

--
🤖 This is an AI-generated automated post.`;
}

async function main() {
  console.log('📡 Fetching GitHub profile data...\n');
  const { profile, repos } = await fetchProfile();

  console.log(`👤  ${profile.name}`);
  console.log(`📦  ${profile.public_repos} repos · 🌟 ${repos.reduce((s, r) => s + r.stargazers_count, 0)} stars`);
  console.log(`🔗  ${profile.html_url}\n`);

  // Generate SVG
  console.log('🎨 Generating profile card SVG...');
  const svg = generateProfileSvg(profile, repos);

  // Convert to PNG
  console.log('🖼️  Converting to PNG...');
  const pngBuffer = await sharp(Buffer.from(svg)).png().toBuffer();

  // Save a copy
  const { writeFileSync } = await import('fs');
  writeFileSync('/tmp/profile-card.png', pngBuffer);
  console.log('   Saved to /tmp/profile-card.png');

  // Upload to LinkedIn
  console.log('📤 Uploading image to LinkedIn...');
  const token = process.env.LINKEDIN_ACCESS_TOKEN!;
  const imageUrn = await uploadProfileImage(pngBuffer, token);
  console.log(`   Image URN: ${imageUrn}`);

  // Generate post content
  console.log('\n📝 Generating LinkedIn post content...');
  const postContent = await generatePostContent(profile, repos);
  console.log('\n' + '─'.repeat(60));
  console.log(postContent);
  console.log('─'.repeat(60) + '\n');

  // Post to LinkedIn
  console.log('📤 Publishing post with image...\n');
  const urn = process.env.LINKEDIN_USER_URN!;

  const body = {
    author: urn,
    lifecycleState: 'PUBLISHED' as const,
    visibility: 'PUBLIC' as const,
    commentary: postContent,
    content: { media: { id: imageUrn } },
    distribution: {
      feedDistribution: 'MAIN_FEED' as const,
      targetEntities: [],
      thirdPartyDistributionChannels: [],
    },
  };

  const resp = await fetch('https://api.linkedin.com/rest/posts', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'X-Restli-Protocol-Version': '2.0.0',
      'LinkedIn-Version': '202606',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!resp.ok) {
    const err = await resp.text().catch(() => 'unknown');
    throw new Error(`LinkedIn post error (${resp.status}): ${err}`);
  }

  const postId = resp.headers.get('x-restli-id') ?? 'unknown';
  console.log('✅ Published successfully!');
  console.log(`   Post ID : ${postId}`);
}

async function uploadProfileImage(
  pngBuffer: Buffer,
  token: string,
): Promise<string> {
  // Register image upload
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
    throw new Error(`Register error: ${await registerResp.text()}`);
  }

  const regData = (await registerResp.json()) as {
    value?: { uploadUrl?: string; image?: string };
  };

  if (!regData?.value?.uploadUrl || !regData?.value?.image) {
    throw new Error(`Invalid register response: ${JSON.stringify(regData)}`);
  }

  // Upload binary
  const uploadResp = await fetch(regData.value.uploadUrl, {
    method: 'PUT',
    body: pngBuffer,
    headers: { 'Content-Type': 'image/png' },
  });

  if (!uploadResp.ok) {
    throw new Error(`Upload error: ${uploadResp.status}`);
  }

  return regData.value.image;
}

main().catch(e => {
  console.error('❌', e);
  process.exit(1);
});
