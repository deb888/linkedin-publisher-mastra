import 'dotenv/config';

const token = process.env.LINKEDIN_ACCESS_TOKEN!;
const userUrn = process.env.LINKEDIN_USER_URN!;
const POST_ID = 'urn:li:share:7484491447631564800';

// ══════════════════════════════════════════════════════════════════════
// AUSTRALIAN UTILITIES HASHTAGS
// ══════════════════════════════════════════════════════════════════════
const AU_HASHTAGS = [
  '#AustralianEnergy',
  '#NEM',
  '#AEMO',
  '#EnergyTrading',
  '#BatteryStorage',
  '#CleanEnergy',
  '#RenewableEnergyAustralia',
  '#SolarEnergy',
  '#WindEnergy',
  '#GridSecurity',
  '#EnergyMarkets',
  '#PowerSystems',
  '#EnergyTransition',
  '#NetZero',
  '#Decarbonisation',
  '#SmartGrid',
  '#EnergyStorage',
  '#FCAS',
  '#FrequencyControl',
  '#WholesaleEnergy',
  '#EnergyPolicy',
  '#AustraliaEnergy',
  '#NationalElectricityMarket',
  '#EnergyInnovation',
  '#GridReliability',
  '#EnergyFlexibility',
  '#DemandResponse',
  '#VirtualPowerPlant',
  '#DistributedEnergy',
  '#EnergyAI',
].join(' ');

// ══════════════════════════════════════════════════════════════════════
// REPLY TEMPLATES — Pick based on comment sentiment
// ══════════════════════════════════════════════════════════════════════

const REPLIES = {
  // --- Positive / Congratulatory ---
  positive: [
    `Thank you! The NEM is one of the most complex real-time markets in the world — 5-min settlements across 5 regions with co-optimised FCAS. Building autonomous intelligence for it has been an incredible engineering challenge. Would love to hear your experience with energy trading systems. ${AU_HASHTAGS}`,
    
    `Appreciate it! The hardest part was getting the degradation cost model right — batteries degrade with every cycle, so the AI needs to factor in ~$2/MWh/cycle penalty when deciding between energy dispatch and FCAS. Happy to dive deeper if you are working in this space. ${AU_HASHTAGS}`,
    
    `Thanks! What excites me most is the 5-min settlement window — it forces every component to be sub-second. MQTT ingestion, bid optimization, compliance checks, all within 300 seconds. The architecture had to be event-driven from day one. ${AU_HASHTAGS}`,
  ],

  // --- Technical Questions ---
  technical_q: [
    `Great question! We use MQTT for AEMO data ingestion (5-min dispatch streams), then Lambda normalizes and stores in DynamoDB for raw data + PostgreSQL for bids/portfolio. The trading engine runs bid optimization with 10-band price/quantity pairs + 8 FCAS services. The AI layer uses LangGraph with Groq for fast inference. Happy to share more details! ${AU_HASHTAGS}`,
    
    `Good catch — the co-optimization between energy and FCAS is the real challenge. A battery can earn from energy dispatch OR frequency control, but doing both simultaneously requires careful SOC management. We model this as a constrained optimization problem with degradation costs baked in. ${AU_HASHTAGS}`,
    
    `The compliance layer is critical. AEMO has strict materiality thresholds for rebids — you cannot just change your bid every 5 minutes without justification. Our auto-rebid controller tracks every change with full audit trail and only submits when the price delta exceeds materiality thresholds. ${AU_HASHTAGS}`,
  ],

  // --- Industry / Career ---
  industry: [
    `Absolutely — the energy sector in Australia is at an inflection point. With 5-min settlements now live, the operators who master real-time autonomous bidding will have a massive competitive advantage. The convergence of AI + energy markets is where the most impactful work is happening right now. ${AU_HASHTAGS}`,
    
    `You are spot on. The skills gap is real — you need people who understand both power systems engineering AND real-time AI. Most energy companies are still running on spreadsheets. The ones who invest in autonomous trading intelligence now will dominate the next decade. ${AU_HASHTAGS}`,
    
    `The NEM is one of the longest continuous electricity markets in the world. 5-min settlements were a decade-long reform. Now that it is live, the opportunity for AI-driven optimization is enormous — especially for battery storage assets that can respond in milliseconds. ${AU_HASHTAGS}`,
  ],

  // --- AEMO / Policy ---
  aemo: [
    `AEMO has done incredible work modernizing the NEM. The 5-min settlement reform was massive — it aligns market signals with physical reality. Combined with the Integrated System Plan and the push toward 82% renewables by 2030, autonomous trading intelligence becomes essential, not optional. ${AU_HASHTAGS}`,
    
    `The MMS (Market Management System) data is incredibly rich but complex. DISPATCHPRICE, BIDDAYOFFER, TRADING_DAY — there are dozens of tables that feed into bid optimization. Building AI that can parse and reason about these tables autonomously was a core engineering challenge. ${AU_HASHTAGS}`,
    
    `Great point about AEMO compliance. The rebidding rules exist to prevent market manipulation, but they also create friction for legitimate optimization. Our system tracks materiality thresholds and generates compliance documentation automatically — so every bid has a clear audit trail. ${AU_HASHTAGS}`,
  ],

  // --- AI / Tech ---
  ai: [
    `The AI stack is LangGraph + Groq (qwen3-32b) for fast inference. The key insight was building domain-specific skills — AEMO market rules, battery physics, trading strategies — that get loaded into every agent session. The agents do not just query data, they understand the market context. ${AU_HASHTAGS}`,
    
    `LangGraph was the right choice for the agent architecture. The planning loop, subagent delegation, and persistent memory fit perfectly with the multi-step nature of energy market analysis. Each agent session can research prices, check constraints, optimize bids, and generate reports autonomously. ${AU_HASHTAGS}`,
    
    `The real-time constraint is what makes this different from typical AI applications. You cannot wait 10 seconds for an LLM response when the dispatch interval is 5 minutes and bid submission deadlines are strict. Groq gives us sub-second inference which makes autonomous bidding viable. ${AU_HASHTAGS}`,
  ],

  // --- Generic / Engagement ---
  generic: [
    `Thanks for the interest! The key takeaway is that battery trading in the NEM is no longer a manual spreadsheet exercise. Autonomous intelligence that can process real-time AEMO data, optimize across energy + FCAS, and submit compliant bids is the future of grid-scale storage. ${AU_HASHTAGS}`,
    
    `Interesting perspective! What part of the autonomous trading stack are you most curious about — the real-time ingestion, the bid optimization, the AI agents, or the compliance layer? Each has its own set of fascinating engineering challenges. ${AU_HASHTAGS}`,
    
    `Appreciate you weighing in! The intersection of AI and energy markets is still early days. Most trading systems are rule-based or spreadsheet-driven. Moving to autonomous AI agents that can research, reason, and act within 5-min windows is a fundamental shift in how grid-scale batteries operate. ${AU_HASHTAGS}`,
  ],
};

// ══════════════════════════════════════════════════════════════════════
// POST REPLY FUNCTION
// ══════════════════════════════════════════════════════════════════════

async function postReply(commentId: string, text: string) {
  const resp = await fetch(
    `https://api.linkedin.com/v2/socialActions/${encodeURIComponent(commentId)}/comments`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        actor: userUrn,
        message: { text },
      }),
    }
  );

  const result = await resp.text();
  return { status: resp.status, body: result };
}

// ══════════════════════════════════════════════════════════════════════
// MAIN
// ══════════════════════════════════════════════════════════════════════

async function main() {
  const action = process.argv[2]; // 'reply' or 'list'
  const category = process.argv[3] || 'positive'; // positive, technical_q, industry, aemo, ai, generic
  const commentId = process.argv[4]; // for reply action

  if (action === 'reply' && commentId) {
    const replies = REPLIES[category as keyof typeof REPLIES] || REPLIES.generic;
    const reply = replies[Math.floor(Math.random() * replies.length)];
    
    console.log(`\nReplying to: ${commentId}`);
    console.log(`Category: ${category}`);
    console.log(`Reply:\n${reply}\n`);
    
    const result = await postReply(commentId, reply);
    console.log('Status:', result.status);
    if (result.status === 201) {
      console.log('✅ Reply posted!');
    } else {
      console.log('Response:', result.body);
    }
    return;
  }

  if (action === 'list-categories') {
    console.log('\nAvailable reply categories:');
    console.log('  positive     - Congratulatory / positive comments');
    console.log('  technical_q  - Technical questions about the system');
    console.log('  industry     - Industry / career discussion');
    console.log('  aemo         - AEMO / policy / market structure');
    console.log('  ai           - AI / tech stack questions');
    console.log('  generic      - General engagement / fallback');
    console.log('\nUsage:');
    console.log('  npx tsx scripts/reply-with-hashtags.ts reply <category> <commentId>');
    console.log('  npx tsx scripts/reply-with-hashtags.ts preview <category>');
    return;
  }

  if (action === 'preview') {
    const replies = REPLIES[category as keyof typeof REPLIES] || REPLIES.generic;
    console.log(`\n--- ${category.toUpperCase()} REPLIES ---\n`);
    replies.forEach((r, i) => {
      console.log(`[${i + 1}]\n${r}\n`);
    });
    return;
  }

  // Default: show help
  console.log(`
LinkedIn Reply Toolkit — Australian Utilities Edition
=====================================================

Commands:
  npx tsx scripts/reply-with-hashtags.ts list-categories
  npx tsx scripts/reply-with-hashtags.ts preview <category>
  npx tsx scripts/reply-with-hashtags.ts reply <category> <commentId>

Categories: positive, technical_q, industry, aemo, ai, generic

Australian Utilities Hashtags included in every reply:
  #AustralianEnergy #NEM #AEMO #EnergyTrading #BatteryStorage
  #CleanEnergy #RenewableEnergyAustralia #GridSecurity #EnergyMarkets
  #SmartGrid #EnergyStorage #FCAS #NationalElectricityMarket
  #EnergyAI #NetZero #Decarbonisation
  `);
}

main().catch(console.error);
