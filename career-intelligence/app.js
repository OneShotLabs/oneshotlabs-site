/* js/career-intelligence.js — independent of the surrounding career page */
(() => {
  'use strict';
  const root=document.querySelector('#appliedIntelligenceSection');
  if(!root) return;
  const $=(q,scope=root)=>scope.querySelector(q), all=(q,scope=root)=>[...scope.querySelectorAll(q)];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const two=n=>String(n).padStart(2,'0');
  const icon=(name)=>`<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.6" fill="${name==='play'?'currentColor':'none'}"><path d="${{next:'M2 12H21M14 5L21 12L14 19',prev:'M22 12H3M10 5L3 12L10 19',play:'M6 4L19 12L6 20Z',pause:'M8 4V20M16 4V20',close:'M5 5L19 19M5 19L19 5'}[name]}"/></svg>`;
  function once(el,fn){
    if(!('IntersectionObserver' in window)||reduce.matches) return fn();
    const io=new IntersectionObserver(entries=>{
      if(!el.isConnected)io.disconnect();
      else if(entries[0].isIntersecting){io.disconnect();fn()}
    });
    io.observe(el);
  }
  function show(el){
    el.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
  }
  all('.signature').forEach(el=>once(el,()=>el.classList.add('osl-reveal')));

  // Verbatim workflow records, proof defaults and authorized lineage.
  const DISCIPLINES = [
      {
        id: "intake", num: "01", name: "Intake & Operations", shortName: "01 Intake",
        skillHeadline: "Workflow & Document Operations",
        skillBlurb: "Converting recurring transaction correspondence, models, and scattered file sets into a centralized, navigable operating record.",
        dealPath: {
          inputs: "Request & correspondence · Sponsorship · Third-party files",
          stage: "Intake-to-Tracker & Document Organization",
          gate: "Confirm authority, resolve exceptions & verify completeness",
          output: "Workflow Management · Controlled Deal Index",
          example: "On Shelton Meadows (illustrative 204-unit LIHTC refinance), inbound correspondence and deal files map cleanly to the operating record while flagging the 6-entity ownership chain for human verification."
        },
        workflows: [
          {
            id: "tracker-pipeline", num: "01", title: "Intake-to-Tracker Pipeline",
            capabilityTag: "Capture · Structure", proofLabel: "Inbound Summary → Structured Record",
            summary: "Converts recurring email, PDF, and file-based inputs into a centralized, reviewable operating record.",
            problem: "Quotes, status updates, and document-derived facts are often captured manually and inconsistently across inboxes and files.",
            pipeline: ["Receive", "Classify", "Extract Fields", "Validate Completeness", "Check Duplicates", "Flag Exceptions"],
            ai: "Extracts defined transaction fields from recurring correspondence and attachments, checks duplicates, and highlights incomplete items.",
            human: "Users review low-confidence fields, resolve duplicates and exceptions, and control which sources are authorized for intake.",
            value: "Creates a shared, current record while reducing repetitive re-entry and preserving exception visibility."
          },
          {
            id: "draw-organizer", num: "02", title: "Document Organization Tools",
            capabilityTag: "Organize · Validate", proofLabel: "Raw Uploads → Controlled Exhibit Index",
            summary: "Structures, indexes, and connects transaction materials so teams can find and review the right evidence quickly.",
            problem: "Transaction files arrive across formats, naming conventions, and locations, making review slower and increasing the risk of missed support.",
            pipeline: ["Classify Files", "Apply Naming Spec", "Tag Metadata", "Link Related Materials", "Identify Gaps"],
            ai: "Classifies incoming files, applies consistent naming and metadata, links related exhibits, and surfaces missing support.",
            human: "A reviewer confirms document relevance, resolves ambiguous classifications, controls access, and determines whether the record is complete.",
            value: "Turns a scattered file set into a navigable, review-ready transaction record."
          }
        ]
      },
      {
        id: "research", num: "02", name: "Knowledge & Policy", shortName: "02 Research",
        skillHeadline: "Knowledge & Guidance Intelligence",
        skillBlurb: "Monitoring approved program guidance for changes and turning institutional requirements and precedent into traceable structuring research.",
        dealPath: {
          inputs: "Program guidance · Approved precedent · Proposed terms",
          stage: "Guidance Change Monitor & Program Guidance Advisor",
          gate: "Verify source authority, effective date & escalation needs",
          output: "Cited Research Brief · Change Register",
          example: "Structures agency program requirements and approved precedent around Shelton Meadows’ restricted-rent refinance context while keeping source authority and escalation boundaries explicit."
        },
        workflows: [
          {
            id: "guidance-monitor", num: "03", title: "Guidance Change Monitor",
            capabilityTag: "Monitor · Interpret", proofLabel: "Source Intake → Structured Change Register",
            summary: "Watches approved knowledge sources for changes and organizes the findings for human review.",
            problem: "Important guidance arrives across multiple channels and can be difficult to monitor consistently through a manual process.",
            pipeline: ["Monitor Approved Sources", "Identify Changes", "Extract Key Details", "Classify Relevance", "Write to Register"],
            ai: "Watches approved program guides, agency notices, and policy updates to isolate potential changes in a structured register.",
            human: "A qualified professional verifies source authority, meaning, effective date, applicability, and any downstream action before relying on the guidance.",
            value: "Creates a visible record of changing guidance and redirects time from repetitive collection toward interpretation."
          },
          {
            id: "guidance-advisor", num: "04", title: "Program Guidance Advisor",
            capabilityTag: "Research · Structure", proofLabel: "Structuring Question → Traceable Research",
            summary: "Turns extensive program guidance and approved precedent into traceable structuring research.",
            problem: "Complex structuring questions can require research across hundreds of pages of changing guidance and prior institutional work.",
            pipeline: ["Frame Question", "Retrieve Approved Sources", "Compare Precedent", "Identify Exceptions", "Assemble Cited Brief"],
            ai: "Retrieves relevant program guidance and comparable approved precedent, surfaces structural exceptions, and assembles a cited brief.",
            human: "The user evaluates recency, factual similarity, conflicting interpretations, and whether specialist review or escalation is required.",
            value: "Compresses the search and synthesis stage while preserving source traceability and professional accountability."
          }
        ]
      },
      {
        id: "underwrite", num: "03", name: "Underwriting & Risk", shortName: "03 Underwrite",
        skillHeadline: "Transaction Analysis & Decision Support",
        skillBlurb: "Testing transaction assumptions against external market evidence, third-party diligence, and standardized financial sensitivity scenarios.",
        dealPath: {
          inputs: "Property & operations · Financial model · Market & diligence",
          stage: "Property & Market Risk Lens · Financial Scenario Analyzer",
          gate: "Validate model logic, interpret local context & judge materiality",
          output: "Financial Analysis · Risk Framing",
          example: "Benchmarks Shelton Meadows ($12.20M first mortgage, $1.05M illustrative NOI, 1.23x DSCR, 72.93% LTV, 8.57% debt yield) against third-party diligence and disciplined NOI/rate stress cases."
        },
        workflows: [
          {
            id: "risk-lens", num: "05", title: "Property & Market Risk Lens",
            capabilityTag: "Compare · Frame", proofLabel: "Stated Inputs vs. Evidence Review",
            summary: "Tests transaction assumptions against market evidence, comparable properties, and scenario sensitivities.",
            problem: "Transaction assumptions can be difficult to evaluate consistently against external market evidence and near-term risk scenarios.",
            pipeline: ["Capture Assumptions", "Normalize External Evidence", "Compare Data", "Add Location Context", "Surface Discrepancies"],
            ai: "Normalizes approved external evidence and third-party diligence alongside stated transaction assumptions to expose material differences.",
            human: "A professional selects suitable evidence, assesses data quality, interprets local context, and determines whether a difference is meaningful. Never represented as a valuation or decision.",
            value: "Creates an inspectable bridge between transaction claims and market evidence without representing the output as a valuation or decision."
          },
          {
            id: "financial-scenario", num: "06", title: "Financial Scenario Analyzer",
            capabilityTag: "Model · Test", proofLabel: "Locked Base Case & Illustrative Stress Toggle",
            summary: "Tests sizing, sensitivities, and alternative assumptions in a consistent, reviewable framework.",
            problem: "Financial conclusions can shift materially when operating, market, or capital assumptions change, but scenario testing is often fragmented across models and commentary.",
            pipeline: ["Identify Drivers", "Run Approved Sensitivities", "Compare Results", "Surface Material Changes", "Organize for Review"],
            ai: "Runs approved operating and rate sensitivities consistently so coverage and sizing shifts are immediately comparable.",
            human: "A finance professional validates the model logic and inputs, selects meaningful scenarios, interprets materiality, and determines which conclusions belong in the decision record.",
            value: "Makes the relationship between assumptions and outcomes easier to inspect without separating analysis from professional judgment."
          }
        ]
      },
      {
        id: "review", num: "04", name: "Review & Governance", shortName: "04 Review",
        skillHeadline: "Review & Governance",
        skillBlurb: "Auditing draft narratives against supporting files before submission and organizing committee feedback into source-grounded responses.",
        dealPath: {
          inputs: "Draft credit narrative · Supporting exhibits · Reviewer comments",
          stage: "Submission Integrity Review · Committee Comment Responder",
          gate: "Resolve substantive flags & approve every revision",
          output: "Transaction Narrative · Committee Materials",
          example: "Reconciles Shelton Meadows’ $43.26M Sources & Uses and flags any mislabeling of the $16.73M derived restricted-rent underwriting value before committee distribution."
        },
        workflows: [
          {
            id: "integrity-review", num: "07", title: "Submission Integrity Review",
            capabilityTag: "Reconcile · Control", proofLabel: "Derived Value & S&U Reconciliation Check",
            summary: "Reviews a transaction narrative against its supporting files for consistency, completeness, and clarity.",
            problem: "A persuasive narrative can still create risk when it conflicts with its source material or leaves material questions unresolved.",
            pipeline: ["Map Claims to Sources", "Compare Repeated Figures", "Run Completeness Checks", "Issue Review Log"],
            ai: "Maps narrative claims to source schedules, compares repeated facts and figures, and surfaces mislabeled or unsupported statements.",
            human: "The deal team resolves each substantive flag and determines materiality. The workflow supports review; it does not certify the submission.",
            value: "Introduces a repeatable quality-control pass before committee or external review."
          },
          {
            id: "comment-responder", num: "08", title: "Committee Comment Responder",
            capabilityTag: "Resolve · Respond", proofLabel: "Committee Queue → Source-Grounded Draft",
            summary: "Organizes reviewer feedback and prepares source-grounded draft responses in the author’s established voice.",
            problem: "Reviewer feedback often requires renewed research, coordinated edits, and careful tracking across a long narrative.",
            pipeline: ["Classify Comments", "Locate Supporting Evidence", "Draft Responses", "Propose Revisions", "Track Resolution"],
            ai: "Turns reviewer feedback into a structured work queue linked to source evidence and drafts source-grounded responses for author review.",
            human: "The author decides whether each comment is substantively resolved, adjusts the language, adds context, and approves every change.",
            value: "Turns review comments into a structured work queue while preserving the author’s responsibility and voice."
          }
        ]
      },
      {
        id: "deliver", num: "05", name: "Narrative & Brand", shortName: "05 Deliver",
        skillHeadline: "Synthesis & Communication Systems",
        skillBlurb: "Synthesizing the complete transaction record into a controlled credit narrative and applying consistent visual standards across deliverables.",
        dealPath: {
          inputs: "Complete approved transaction record · Brand standards",
          stage: "Transaction Narrative Studio · Brand Marketing System",
          gate: "Validate facts, shape risk framing & own final release",
          output: "Transaction Narrative · Executive Presentation",
          example: "Connects Shelton Meadows’ sizing ($12.20M / 1.23x), capitalization ($43.26M), and 6-entity control path to Chris Dalton into one traceable narrative and locked visual hierarchy."
        },
        workflows: [
          {
            id: "narrative-studio", num: "09", title: "Transaction Narrative Studio",
            capabilityTag: "Synthesize · Communicate", proofLabel: "Source-Linked Narrative Excerpt",
            summary: "Synthesizes the full lending record into a structured transaction narrative for professional refinement.",
            problem: "A credit narrative must reconcile the request, sponsor, property, operations, model, terms, market evidence, due diligence, and governing guidance into one supportable professional argument.",
            pipeline: ["Assemble Record", "Map Credit Outline", "Draft by Section", "Connect Claims to Evidence", "Flag Support Gaps"],
            ai: "Maps each approved input into a controlled credit outline, drafts section by section with source provenance, and identifies missing support.",
            human: "The author validates every material fact and calculation, resolves conflicts, determines risk framing, and owns the final narrative.",
            value: "Creates a consistent starting point and makes missing evidence easier to see before formal review."
          },
          {
            id: "brand-system", num: "10", title: "Brand Marketing System",
            capabilityTag: "Design · Standardize", proofLabel: "Unformatted Draft → v1.2 Metric Baseline Lock",
            summary: "Applies a consistent voice, visual identity, and content structure across professional communications.",
            problem: "Brand and marketing materials lose clarity when content moves across authors, channels, formats, and audiences.",
            pipeline: ["Map Standards", "Normalize Hierarchy", "Adapt for Channel", "Flag Exceptions"],
            ai: "Applies approved messaging hierarchy, canonical typography, and metric baseline alignment across deliverables while flagging deviations.",
            human: "A brand owner confirms positioning, tone, audience fit, accessibility, and final visual quality before release.",
            value: "Connects structured content operations with consistent, recognizable communication."
          }
        ]
      }
    ];

    const ALL_WORKFLOWS = DISCIPLINES.flatMap(d => d.workflows.map(w => ({ ...w, discipline: d })));

    // Clean Proof Interaction State
    const proofState = {
      "tracker-pipeline": { parsed: false, approved: false },
      "draw-organizer": { organized: false, gapLogged: false },
      "guidance-monitor": { view: "register", confirmed: false },
      "guidance-advisor": { lensIdx: 0 },
      "risk-lens": { reviewed: false },
      "financial-scenario": { caseIdx: 0 },
      "integrity-review": { checked: false, corrected: false },
      "comment-responder": { idx: 0, resolved: { 0: false, 1: false } },
      "narrative-studio": { cite: "sizing" },
      "brand-system": { locked: false }
    };

    // Optional Full Map Data
    const MAP_INPUTS = [
      { id: "correspondence", t: "Request & correspondence", rel: ["tracker-pipeline", "narrative-studio", "comment-responder", "human-review", "narrative-document", "tracker"] },
      { id: "sponsorship", t: "Sponsorship & participants", rel: ["tracker-pipeline", "narrative-studio", "integrity-review", "human-review", "narrative-document", "committee-materials"] },
      { id: "property-operations", t: "Property & operations", rel: ["risk-lens", "financial-scenario", "narrative-studio", "integrity-review", "human-review", "analysis-table"] },
      { id: "financial-model", t: "Financial model & sizing", rel: ["risk-lens", "financial-scenario", "narrative-studio", "integrity-review", "human-review", "analysis-table", "narrative-document", "committee-materials"] },
      { id: "terms-structure", t: "Proposed terms & structure", rel: ["guidance-advisor", "financial-scenario", "narrative-studio", "integrity-review", "human-review", "research-brief", "committee-materials"] },
      { id: "market", t: "Market & location", rel: ["risk-lens", "narrative-studio", "human-review", "analysis-table", "presentation"] },
      { id: "due-diligence", t: "Third-party due diligence", rel: ["risk-lens", "integrity-review", "draw-organizer", "narrative-studio", "human-review", "analysis-table"] },
      { id: "guidance", t: "Guidance & precedent", rel: ["guidance-monitor", "guidance-advisor", "integrity-review", "narrative-studio", "human-review", "research-brief"] }
    ];
    const MAP_OUTS = [
      { id: "research-brief", t: "Research Brief", rel: ["guidance", "terms-structure", "guidance-monitor", "guidance-advisor", "brand-system", "human-review"] },
      { id: "analysis-table", t: "Financial Analysis", rel: ["property-operations", "financial-model", "due-diligence", "market", "risk-lens", "financial-scenario", "draw-organizer", "human-review"] },
      { id: "narrative-document", t: "Transaction Narrative", rel: ["correspondence", "sponsorship", "financial-model", "guidance", "narrative-studio", "integrity-review", "comment-responder", "brand-system", "human-review"] },
      { id: "tracker", t: "Workflow Management", rel: ["correspondence", "tracker-pipeline", "draw-organizer", "guidance-monitor", "comment-responder", "human-review"] },
      { id: "presentation", t: "Executive Presentation", rel: ["market", "risk-lens", "brand-system", "human-review"] },
      { id: "committee-materials", t: "Committee Materials", rel: ["sponsorship", "financial-model", "terms-structure", "financial-scenario", "integrity-review", "comment-responder", "narrative-studio", "human-review"] }
    ];
    const MAP_REL = {};
    MAP_INPUTS.forEach(i => { MAP_REL[i.id] = new Set(i.rel); });
    MAP_OUTS.forEach(o => { MAP_REL[o.id] = new Set(o.rel); });
    ALL_WORKFLOWS.forEach(w => {
      MAP_REL[w.id] = new Set(["human-review"]);
      MAP_INPUTS.forEach(i => { if (i.rel.includes(w.id)) MAP_REL[w.id].add(i.id); });
      MAP_OUTS.forEach(o => { if (o.rel.includes(w.id)) MAP_REL[w.id].add(o.id); });
    });



  // A common drafting scale, with a separate source, transformation and output for each workflow.
  function diagram(num){
    const ink='#1D2F4E',paper='#FFFDF8',gold='#C6A153',wash='#F3E7C8';
    const hatch='url(#engrave-'+num+')';
    const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
    const group=(x,y,body,cls='')=>`<g transform="translate(${x} ${y})" class="${cls}">${body}</g>`;
    const path=(d,fill='none',weight=1.05,stroke=ink)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${weight}"/>`;
    const box=(x,y,w,h,fill=paper,weight=1)=>path(`M${x} ${y}h${w}v${h}h-${w}Z`,fill,weight);
    const rule=(d,w=.85)=>path(d,'none',w);
    const signal=(d,w=1.85)=>path(d,'none',w,'#A77E36');
    const dot=(x,y,r=3,fill=paper)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#A77E36" stroke-width="1.35"/>`;
    const fine=(n,x,y,w,step=5)=>repeat(n,i=>rule(`M${x} ${y+i*step}h${w*[1,.78,.95,.63][i%4]}`,.8));
    const sheet=(x,y,w,h,body)=>group(x,y,
      path(`M0 0l6 -5h${w}v${h}l-6 5Z`,paper)+
      path(`M${w} 0l6 -5v${h}l-6 5Z`,hatch)+
      box(0,0,w,h)+body);
    const page=(x,y,w=62,h=79)=>group(x,y,
      path(`M0 0H${w-13}L${w} 13V${h}H0Z`,paper,1.25)+
      path(`M${w-13} 0v13h13Z`,hatch)+box(8,10,20,3,ink)+fine(4,8,22,w-16)+fine(3,8,47,w-16));
    const ledger=(x,y)=>sheet(x,y,112,81,
      box(0,0,112,15,ink)+path('M7 7h28M67 7h9m7 0h21','none',1.4,paper)+
      box(0,45,112,16,wash,.65)+rule('M0 30h112M0 61h112M20 15v66M77 15v66')+
      repeat(4,i=>group(0,23+16*i,rule(`M27 0h${[38,29,43,24][i]}M${[90,84,89,85][i]} 0H104`,1.35)+
      (i===2?signal('M5 -1l4 4 7 -8',2):box(7,-3,6,6,paper,.75)))));
    const folder=(x,y,w=78)=>group(x,y,
      path(`M0 0h24l5 5h${w-29}v24H0Z`,ink)+box(5,6,w-11,20)+path(`M0 11h${w}l-4 19H-4Z`,paper)+
      box(5,16,19,7,wash,.8)+fine(2,31,17,w-41,4));
    const stack=page(39,24)+page(52,32)+page(65,40);
    const link=signal('M151 76H267M259 70l8 6 -8 6')+dot(151,76);
    const coin=(x,y,inside)=>group(x,y,`<circle r="18" fill="${paper}" stroke="${ink}" stroke-width="1.15"/><circle r="15" fill="none" stroke="${gold}" stroke-width=".9"/>`+inside);
    const tick=rule('M-8 0l5 5 11 -11',2);
    let left='',bridge=link,right='';
    switch(num){
      case '01':
        left=page(52,23)+page(65,31)+path('M37 72L88 39L139 72V120H37Z',ink)+
          box(48,53,80,61)+box(57,61,24,4,ink)+fine(4,57,72,59)+
          path('M37 72L88 101L139 72V120H37Z',paper,1.5)+path('M37 72L74 93L37 120Z',hatch)+
          path('M37 120L79 89H97L139 120Z',paper,1.25)+rule('M43 117H133',.65);
        bridge=link+coin(210,76,path('M-9 -6H9L2 1V7L-2 9V1Z',wash,1.2));right=ledger(275,39);
        break;
      case '02':
        left=stack+path('M30 84h31l7 6h70v33H30Z',ink)+path('M30 99H141L135 126H24Z',paper,1.35)+
          box(36,106,32,12,hatch)+fine(2,80,109,42);
        bridge=signal('M143 76H270M190 76Q201 76 201 65V38Q201 29 210 29H270M190 76Q201 76 201 87V113Q201 122 210 122H270')+dot(201,76,4,gold);
        right=repeat(3,i=>folder(276,13+46*i,106));break;
      case '03':
        left=sheet(34,33,73,83,box(8,9,29,4,ink)+fine(8,8,23,56,7))+page(75,45,63,79)+signal('M80 76h53M80 80h53');
        bridge=link+coin(210,76,rule('M-8 -4H0M4 -4h6M-8 5h16M-4 -8v8',1.7));
        right=sheet(281,23,91,108,box(0,0,91,14,ink)+fine(2,9,23,69)+box(0,36,91,13,wash,.7)+
          rule('M6 42h8M22 42h50M6 83h8M10 79v8M22 83h58',1.7)+fine(3,9,56,72)+fine(2,9,94,66)+signal('M95 36h5v13h-5M95 75h5v15h-5'));
        break;
      case '04':
        left=repeat(3,i=>group(35,32+i*30,path('M0 0L10 -7H106L96 0Z',paper)+box(0,0,96,21,i===1?paper:ink)+
          path('M96 0l10 -7v21l-10 7Z',hatch)+path('M8 5v11M12 5v11M23 9h46M23 13h26','none',1,i===1?ink:paper)+box(78,5,10,10,wash)));
        bridge=link+coin(210,76,path('M-10 -4L-6 -8H5L10 -4V6H-10Z',wash)+rule('M-6 -4h12M-6 0h7M-6 4h9'));
        right=sheet(280,26,82,100,box(8,10,35,5,ink)+fine(4,8,25,64)+fine(3,8,53,63)+box(8,78,59,13,wash)+fine(2,13,82,48,4))+
          signal('M343 61H380V35h10M380 61v35h10')+dot(343,61)+dot(390,35)+dot(390,96);break;
      case '05':
        left=path('M19 114L71 87L154 104L102 132Z',hatch)+
          path('M34 112V57L93 27V117Z',paper)+path('M93 27L139 47V109L93 117Z',ink)+
          path('M34 57L93 27L139 47L135 41L93 20L34 50Z',paper)+
          repeat(4,i=>repeat(4,j=>group(40+i*13,61-i*6+j*(12+i*1.5),path('M0 0l8 -3v8l-8 2Z',ink))))+
          repeat(4,i=>path(`M94 ${41+i*18}l44 ${16-i*5}`,'none',2,paper))+path('M104 34v79M116 39v72M128 44v65','none',1,paper);
        bridge=link+coin(210,76,rule('M-9 -4H8L4 -8M9 5H-8L-4 9',1.55));
        right=sheet(275,33,111,90,box(0,0,111,14,ink)+rule('M34 14V90M73 14V90M0 33h111M0 52h111M0 71h111')+
          repeat(4,i=>group(0,23+i*19,rule('M6 0h19')+box(72-i*4,-4,5+i*4,8,i==2?gold:hatch)+rule('M86 0h18',1.7))));
        break;
      case '06':
        left=ledger(27,39);
        bridge=link+coin(210,76,rule('M-9 -6H9M-9 0H9M-9 6H9')+dot(-4,-6,2)+dot(4,0,2)+dot(-2,6,2));
        right=sheet(273,28,115,98,rule('M10 10V85H106',1.55)+repeat(6,i=>rule(`M7 ${15+i*12}h5`))+
          path('M11 24H39L100 38L100 65L39 24Z',hatch,.75)+rule('M11 24H39L100 38M39 24L100 65M39 24L100 56',1.55)+
          signal('M9 75H108')+dot(39,24)+dot(100,38)+dot(100,56)+dot(100,65));
        break;
      case '07':
        left=sheet(43,27,91,102,box(10,9,36,5,ink)+fine(4,10,24,72)+fine(4,10,72,73)+box(7,46,76,17,wash)+rule('M13 55h64',1.4));
        bridge=signal('M125 81H176Q185 81 185 72V62Q185 53 194 53H231Q240 53 240 62V84Q240 93 249 93H276')+dot(125,81)+coin(211,53,tick);
        right=ledger(276,40);break;
      case '08':
        left='';right='';
        bridge=rule('M67 76H92V115H116',1.4)+signal('M67 76H83Q92 76 92 67V45Q92 36 101 36H177Q186 36 186 45V67Q186 76 195 76H359')+
          [[25,58],[116,18],[116,97],[202,58],[276,58],[349,58]].map(([x,y],i)=>sheet(x,y,41,35,
          i===5?box(0,0,41,35,ink)+`<circle cx="20" cy="11" r="5" fill="${paper}"/>`+path('M9 28Q9 18 20 18T31 28Z',paper):
          box(5,6,13,4,i===2?hatch:gold)+fine(3,5,16,31))).join('')+dot(92,76);
        break;
      case '09':
        left=repeat(3,i=>sheet(44,18+i*44,89,29,box(0,0,21,29,ink)+path('M5 10h11M5 14h8M5 18h10','none',1,paper)+fine(3,29,9,52)));
        bridge=signal('M133 32H171Q180 32 180 41V49Q180 58 189 58H285M133 76H285M133 120H171Q180 120 180 111V103Q180 94 189 94H285');
        right=sheet(285,22,89,111,box(9,10,32,4,ink)+fine(2,9,21,65)+repeat(3,i=>group(0,36+18*i,
          box(8,-4,[58,70,45][i],8,wash,.5)+rule(`M11 0h${[50,64,39][i]}M9 9h67`)+dot(0,0,2.8)))+rule('M9 90h40M9 99h22',1.4));break;
      case '10':
        const metric=(x,y)=>sheet(x,y,32,54,fine(2,5,9,21)+box(5,26,22,12,ink)+rule('M5 44h15'));
        left=repeat(3,i=>metric(23+i*42,[42,69,30][i]));
        bridge=link+coin(210,76,rule('M-9 6H9M-7 3V-6M0 3V-9M7 3V-3',2.1));
        right=repeat(3,i=>metric(274+i*42,50))+signal('M264 50H401M264 89H401M264 104H401')+dot(265,89,2.7)+dot(401,89,2.7);
    }
    const marks=rule('M7 17H19M13 11V23M401 17H413M407 11V23M7 135H19M13 129V141M401 135H413M407 129V141',1);
    return `<svg class="diagram" viewBox="0 0 420 152" stroke-linejoin="round" fill="none" aria-hidden="true">
      <defs><pattern id="engrave-${num}" patternUnits="userSpaceOnUse" width="3" height="3"><path d="M0 3L3 0" stroke="${ink}" stroke-width=".74"/></pattern></defs>
      <g opacity=".15">${repeat(19,i=>rule(`M${30+20*i} 9V143`,.55))}${repeat(7,i=>rule(`M8 ${16+i*20}H412`,.55))}</g>
      <g opacity=".65">${marks}</g>
      ${group(0,0,left,'origin')}${group(0,0,bridge,'transfer')}${group(0,0,right,'result')}
    </svg>`;
  }

  function draft(scope){
    // Draw source, trace the conversion, then settle the output. No idle animation.
    const artwork=$('.diagram',scope);
    const lines=all('.transfer path',artwork);
    lines.forEach(p=>p.setAttribute('pathLength',1));
    once(scope,()=>artwork.classList.add('drawn'));
    function trace(){
      if(reduce.matches||!artwork.classList.contains('drawn')||artwork.getAnimations({subtree:true}).some(a=>a.playState==='running'))return;
      for(const el of lines){
        if(el.getAttribute('stroke')!=='#A77E36')continue;
        el.getAnimations().forEach(a=>a.cancel());
        el.animate([{strokeDasharray:'1',strokeDashoffset:1},{strokeDasharray:'1',strokeDashoffset:0}],{duration:510,easing:'cubic-bezier(.22,.68,.24,1)'});
      }
    }
    scope.onpointerenter=e=>{if(e.pointerType==='mouse')trace()};
    $('button',scope).onfocus=e=>{if(e.target.matches(':focus-visible'))trace()};
  }
  const tabs=$('#disciplineTabs'), grid=$('#workflowsGrid'), panel=$('#disciplinePanel'), sheet=$('#systemDetailSheet'), indexButton=$('#toggleAllIndexBtn');
  let stage=0,indexMode=false,opened=null;
  tabs.innerHTML=DISCIPLINES.map((d,i)=>`<button role="tab" id="disc-${i}" aria-controls="disciplinePanel"><span class="mono">${d.num}</span>${d.shortName.slice(3)}</button>`).join('')+'<i id="indicator" aria-hidden="true"></i>';
  const tabList=all('[role=tab]');
  function moveIndicator(instant=false){
    const bar=$('#indicator');
    if(instant)bar.style.transition='none';
    const t=tabList[stage];
    Object.assign(bar.style,{width:t.offsetWidth+'px',transform:'translateX('+t.offsetLeft+'px)'});
    if(instant){void bar.offsetWidth;bar.style.removeProperty('transition')}
  }
  function select(i,asIndex=false){
    stage=i; indexMode=asIndex; closeSheet(false);
    tabList.forEach((b,n)=>{b.setAttribute('aria-selected',n===i);b.tabIndex=n===i?0:-1});
    panel.setAttribute('aria-labelledby','disc-'+i);
    indexButton.setAttribute('aria-pressed',indexMode);
    $('span',indexButton).textContent=indexMode?'Back to discipline':'View all 10 as index';
    const d=DISCIPLINES[i];
    $('#disciplineContext').innerHTML=indexMode?'<h3>Complete Portfolio Index</h3><p>Select any workflow to inspect its architecture, human governance boundary, and interactive proof.</p>':`<h3>${d.skillHeadline}</h3><p>${d.skillBlurb}</p>`;
    grid.classList.toggle('index',indexMode);
    grid.innerHTML=(indexMode?ALL_WORKFLOWS:d.workflows).map(w=>{
      const attrs=`data-inspect="${w.id}" aria-expanded="false" aria-controls="systemDetailSheet" aria-label="Inspect ${w.title}"`;
      if(indexMode)return `<button ${attrs}><span class="mono">${w.num}</span>${w.title}<span class="cross"></span></button>`;
      return `<article class="card enter"><div class="row mono"><span>System ${w.num}</span><span>${w.capabilityTag}</span></div>${diagram(w.num)}<h4>${w.title}</h4><p>${w.summary}</p><button ${attrs}><span>Inspect architecture &amp; proof</span>${icon('next')}</button></article>`;
    }).join('');
    all('.card').forEach(draft);
    moveIndicator();lastHeight=panel.offsetHeight;connect(true);
  }
  tabList.forEach((b,i)=>b.onclick=()=>{select(i)});
  function arrowKeys(parent,buttons){
    parent.onkeydown=e=>{
      const i=buttons.indexOf(e.target);
      const n=({Home:0,End:4,ArrowLeft:(i+4)%5,ArrowRight:(i+1)%5})[e.key];
      if(n===undefined||i<0)return;
      e.preventDefault();buttons[n].focus({preventScroll:true});buttons[n].click();
    };
  }
  arrowKeys(tabs,tabList);
  indexButton.onclick=()=>{select(stage,!indexMode)};
  function closeSheet(focus=true){
    if(!opened)return;
    const old=opened;
    sheet.hidden=true;sheet.innerHTML='';opened=null;
    old.setAttribute('aria-expanded',false);old.setAttribute('aria-label','Inspect '+ALL_WORKFLOWS.find(w=>w.id===old.dataset.inspect).title);
    old.closest('article')?.classList.remove('inspected');
    if(!indexMode)old.innerHTML='<span>Inspect architecture &amp; proof</span>'+icon('next');
    if(focus)old.focus();
    connect(false);
  }
  grid.onclick=e=>{
    const btn=e.target.closest('[data-inspect]');if(!btn)return;
    if(opened===btn)return closeSheet();
    closeSheet(false);
    const w=ALL_WORKFLOWS.find(w=>w.id===btn.dataset.inspect);
    if(indexMode){stage=DISCIPLINES.indexOf(w.discipline);select(stage,true)}
    opened=$('[data-inspect="'+w.id+'"]');opened.setAttribute('aria-expanded',true);opened.setAttribute('aria-label','Close '+w.title);
    opened.closest('article')?.classList.add('inspected');
    if(!indexMode)opened.innerHTML='<span>Close architecture details</span>'+icon('close');
    sheet.innerHTML=`<div class="row sheetHead"><div><p class="mono">System ${w.num} · ${w.capabilityTag}</p><h3 id="sheet-title">${w.title}</h3></div><button id="closeSheetBtn">Close</button></div>
      <div class="steps"><h4 class="mono">Workflow Steps</h4><ol>${w.pipeline.map((step,i)=>`<li style="--order:${i}"><b>${two(i+1)}</b><span>${step}</span></li>`).join('')}</ol></div>
      <div class="columns"><div><h4 class="mono">Problem &amp; Value</h4><p>${w.problem}</p><p>${w.value}</p></div>
      <div><h4 class="mono">What AI Accelerates</h4><p>${w.ai}</p></div><div><h4 class="mono">Human Judgment</h4><p>${w.human}</p></div></div>
      <button class="row" id="toggleProofBtn" aria-expanded="false" aria-controls="proofContainer"><strong>Prove It</strong><span>${w.proofLabel}</span><span class="cross"></span></button>
      <div id="proofContainer" class="ui" hidden></div>`;
    sheet.hidden=false;
    sheet.style.setProperty("--count",w.pipeline.length);
    const close=$('#closeSheetBtn'), toggle=$('#toggleProofBtn'), box=$('#proofContainer');
    close.onclick=()=>closeSheet();
    toggle.onclick=()=>{
      box.hidden=!box.hidden;toggle.setAttribute('aria-expanded',!box.hidden);
      if(!box.hidden){
        box.dataset.specimen=w.num;
        if(+w.num<6)renderProofDemo(w.id,box);else advanced(w,box);
        show(toggle);
      }else toggle.focus();
    };
    close.focus({preventScroll:true});show(sheet);connect(true);
  };
  // Illustrative specimens. 01–05 keep the approved source interactions.
  function renderProofDemo(wfId, container) {
      const st = proofState[wfId];
      if (!st || !container) return;

      // 01 INTAKE-TO-TRACKER PIPELINE (Canonical Shelton Meadows facts only)
      if (wfId === "tracker-pipeline") {
        container.innerHTML = `
          <div>
            <div>
              <span>Illustrative Proof · Inbound Summary → Structured Record</span>
              <div class="tools">
                <button type="button" data-act="raw">1. Inbound Note</button>
                <button type="button" data-act="parse">2. Structured Record</button>
              </div>
            </div>
            ${!st.parsed ? `
              <div>
                <p class="ui-mono">Subject: Shelton Meadows Apartments — LIHTC Refinance / Redevelopment Intake</p>
                <p>“204-unit multifamily property in Omaha, Nebraska (built 1984), rent-restricted LIHTC context. Proposed $12.20M first mortgage within $43.26M reconciled total capitalization. Ownership flows through six entities to Key Principal &amp; Guarantor Chris Dalton.”</p>
              </div>
            ` : `
              <div>
                <table>
                  <tbody>
                    <tr><td>Asset Profile</td><td>Shelton Meadows Apartments · Omaha, NE · 204 units · Built 1984</td><td class="ui-mono">Captured</td></tr>
                    <tr><td>Financing &amp; Cap</td><td>$12.20M First Mortgage · $43.26M Total Cap / Sources &amp; Uses</td><td class="ui-mono">Reconciled</td></tr>
                    <tr><td>Control &amp; Guarantor</td><td>6-entity structure → Chris Dalton (Key Principal &amp; Guarantor)</td><td class="ui-mono">${st.approved ? 'Verified' : 'Review Flag'}</td></tr>
                  </tbody>
                </table>
                <div>
                  <span>${st.approved ? 'Reviewer confirmed multi-tier control structure and authorized record update.' : 'Multi-tier entity ownership flagged for human confirmation prior to intake lock.'}</span>
                  <button type="button" data-act="approve">${st.approved ? 'Verified by Reviewer ✓' : 'Verify Ownership Chain'}</button>
                </div>
              </div>
            `}
          </div>
        `;
        container.querySelectorAll("[data-act]").forEach(b => b.addEventListener("click", () => {
          if (b.dataset.act === "raw") st.parsed = false;
          if (b.dataset.act === "parse") st.parsed = true;
          if (b.dataset.act === "approve") st.approved = !st.approved;
          refresh(b);
        }));
      }

      // 02 DOCUMENT ORGANIZATION TOOLS (Structural CRE categories, zero invented counts)
      else if (wfId === "draw-organizer") {
        container.innerHTML = `
          <div>
            <div>
              <span>Illustrative Proof · Unsorted Uploads → Controlled Exhibit Index</span>
              <button type="button" data-act="toggle">
                ${st.organized ? 'Show Raw Uploads' : 'Apply Controlled Index'}
              </button>
            </div>
            ${!st.organized ? `
              <div class="ui-mono">
                <div>RentRoll_T12_latest_draft.xlsx</div>
                <div>OrgChart_Shelton_entities.pdf</div>
                <div>ThirdParty_CNA_PhaseI_scan.pdf</div>
                <div>LIHTC_LURA_draft_unsigned.pdf</div>
              </div>
            ` : `
              <div>
                <table>
                  <tbody>
                    <tr><td class="ui-mono">01_Financials</td><td>Operating History (T-12), Rent Roll &amp; Reconciled Sources &amp; Uses</td><td class="ui-mono">Indexed</td></tr>
                    <tr><td class="ui-mono">02_Ownership</td><td>6-Entity Structure → Chris Dalton (Key Principal &amp; Guarantor)</td><td class="ui-mono">Linked</td></tr>
                    <tr><td class="ui-mono">03_Diligence</td><td>Appraisal · Physical Condition (PCA / CNA) · Environmental (Phase I)</td><td class="ui-mono">Indexed</td></tr>
                    <tr><td class="ui-mono">04_Compliance</td><td>Rent-Restricted LURA / Regulatory Agreement (unsigned draft)</td><td class="ui-mono">${st.gapLogged ? 'Gap Tracked' : 'Gap Flag'}</td></tr>
                  </tbody>
                </table>
                <div>
                  <button type="button" data-act="gap">${st.gapLogged ? 'Execution Condition Tracked ✓' : 'Confirm Gap & Track Executed Copy'}</button>
                </div>
              </div>
            `}
          </div>
        `;
        container.querySelectorAll("[data-act]").forEach(b => b.addEventListener("click", () => {
          if (b.dataset.act === "toggle") st.organized = !st.organized;
          if (b.dataset.act === "gap") st.gapLogged = !st.gapLogged;
          refresh(b);
        }));
      }

      // 03 GUIDANCE CHANGE MONITOR (Pure structural register — zero fabricated section numbers)
      else if (wfId === "guidance-monitor") {
        container.innerHTML = `
          <div>
            <div>
              <span>Illustrative Proof · Approved Source Monitoring → Change Register</span>
              <div class="tools">
                <button type="button" data-v="sources">Approved Channels</button>
                <button type="button" data-v="register">Change Register</button>
              </div>
            </div>
            ${st.view === "sources" ? `
              <div>
                <p>Authorized Monitoring Scope (Zero Unapproved Sources):</p>
                <p>Agency Program Guides (FHA / HUD MAP Guide · Fannie Mae DUS Guide · Freddie Mac Multifamily Seller/Servicer Guide), official bulletins &amp; mortgagee letters, and internal institutional credit policy updates.</p>
              </div>
            ` : `
              <table>
                <thead>
                  <tr class="ui-mono">
                    <th>Register Field</th><th>Structured Capture</th><th>Governance</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>Source &amp; Effective Date</td><td>Official issuing notice, publication date &amp; transition rules</td><td class="ui-mono">Cited</td></tr>
                  <tr><td>Program Applicability</td><td>Mapped to active transaction types (e.g., LIHTC refinance)</td><td class="ui-mono">Tagged</td></tr>
                  <tr><td>Downstream Action</td><td>Held pending qualified professional verification before reliance</td><td class="ui-mono">${st.confirmed ? 'Verified' : 'Pending Sign-Off'}</td></tr>
                </tbody>
              </table>
              <div>
                <button type="button" data-act="confirm">${st.confirmed ? 'Authority & Applicability Verified ✓' : 'Verify Authority & Applicability'}</button>
              </div>
            `}
          </div>
        `;
        container.querySelectorAll("[data-v]").forEach(b => b.addEventListener("click", () => { st.view = b.dataset.v; refresh(b); }));
        container.querySelector("[data-act='confirm']")?.addEventListener("click", () => { st.confirmed = !st.confirmed; refresh(container.querySelector("[data-act=confirm]")); });
      }

      // 04 PROGRAM GUIDANCE ADVISOR (Structural agency research proof — zero fake citations)
      else if (wfId === "guidance-advisor") {
        const lenses = [
          { label: "Program Requirements", title: "Authoritative Program Basis", detail: "Maps a structuring question—such as restricted-rent LIHTC refinance sizing and subordinate debt coordination—directly to current agency program guides with exact source citations preserved." },
          { label: "Approved Precedent", title: "Institutional Precedent Comparison", detail: "Surfaces prior closed institutional transactions with comparable capital stacks, highlighting factual similarities and key structural differences for professional judgment." },
          { label: "Exceptions & Escalation", title: "Explicit Escalation Trigger", detail: "Flags policy exceptions, conflicting interpretations, or waiver pathways clearly so the deal team knows when specialist legal, agency, or credit-committee escalation is required." }
        ];
        const cur = lenses[st.lensIdx];
        container.innerHTML = `
          <div>
            <div>
              <span>Illustrative Proof · Three-Part Structuring Research Frame</span>
            </div>
            <div>
              ${lenses.map((l, i) => `<button type="button" data-li="${i}">${l.label}</button>`).join("")}
            </div>
            <div>
              <p class="ui-mono">${cur.title}</p>
              <p>${cur.detail}</p>
            </div>
          </div>
        `;
        container.querySelectorAll("[data-li]").forEach(b => b.addEventListener("click", () => { st.lensIdx = Number(b.dataset.li); refresh(b); }));
      }

      // 05 PROPERTY & MARKET RISK LENS (Canonical asset profile + structural diligence pillars — zero invented comps)
      else if (wfId === "risk-lens") {
        container.innerHTML = `
          <div>
            <div>
              <span>Illustrative Proof · Stated Assumptions vs. Evidence Framing</span>
              <div class="tools">
                <button type="button" data-r="0">Deal Inputs</button>
                <button type="button" data-r="1">Evidence Review</button>
              </div>
            </div>
            <table>
              <tbody>
                <tr><td>Asset &amp; Operations</td><td>${st.reviewed ? 'Evaluated against Omaha rent-restricted market study &amp; T-12 trend' : 'Shelton Meadows · 204u · 1984 · $1.05M Stabilized NOI (illustrative)'}</td><td class="ui-mono">${st.reviewed ? 'Benchmarked' : 'Input'}</td></tr>
                <tr><td>Physical Diligence</td><td>${st.reviewed ? '1984 vintage scope reconciled against PCA / CNA &amp; reserve schedule' : 'Refinance / redevelopment physical scope &amp; operating continuity'}</td><td class="ui-mono">${st.reviewed ? 'Reconciled' : 'Input'}</td></tr>
                <tr><td>Governance Boundary</td><td>${st.reviewed ? 'Professional judges local context &amp; materiality; never a valuation.' : 'Output frames discrepancies for underwriter challenge—not a decision.'}</td><td class="ui-mono">Explicit</td></tr>
              </tbody>
            </table>
          </div>
        `;
        container.querySelectorAll("[data-r]").forEach(b => b.addEventListener("click", () => { st.reviewed = b.dataset.r === "1"; refresh(b); }));
      }

      const active=container.querySelectorAll("[data-v],[data-r],[data-li],[data-act=raw],[data-act=parse]");
      active.forEach((e,i)=>e.setAttribute("aria-pressed",String(i===(st.lensIdx ?? Number(st.parsed || st.reviewed || st.view==="register")))));
      function refresh(el){
        const key = Array.from(el.attributes).find(x=>x.name.startsWith("data-"));
        renderProofDemo(wfId,container);
        container.querySelector("["+key.name+"='"+key.value+"']")?.focus({preventScroll:true});
      }
    }
  const cases = [
          { name: "Base Case (Locked)", dscr: "1.23x", ltv: "72.93%", dy: "8.57%", note: "Canonical illustrative base case: $12.20M first mortgage, $1.05M stabilized NOI (illustrative), $16.73M derived restricted-rent underwriting value." },
          { name: "Illustrative -5% NOI", dscr: "1.17x", ltv: "72.93%*", dy: "8.14%", note: "Illustrative 5% NOI stress remains above a 1.15x affordable multifamily DSCR reference. *LTV held at derived base value pending cap-rate sensitivity." },
          { name: "Illustrative +50 bps Rate", dscr: "1.16x", ltv: "72.93%", dy: "8.57%", note: "Isolates debt-service coverage impact (+50 bps rate shock) against a 1.15x affordable DSCR benchmark while debt yield remains 8.57%." }
        ];

  const items = [
          {
            tab: "Comment 01 · Control Path",
            q: "Confirm the exact ownership control path from the borrowing entity to the Key Principal & Guarantor.",
            cite: "Locked 6-Entity Ownership Schedule",
            draft: "Shelton Meadows Preservation Associates LLC (Mortgagor) is managed by Shelton Meadows Preservation Manager, LLC (0.01%) alongside Beta Theta Investment Fund, LP (99.99%), controlled through MMK Investment Fund, LLC and Beta Theta Investment Fund, LLC by Chris Dalton (Manager · Key Principal & Guarantor)."
          },
          {
            tab: "Comment 02 · Value vs. Cap",
            q: "Distinguish underwriting value clearly from total transaction capitalization in the executive summary.",
            cite: "Reconciled Sources & Uses ($43.26M) · Restricted-Rent Sizing ($16.73M)",
            draft: "Total transaction capitalization / Sources & Uses reconciles at $43.26M. The $16.73M figure reflects the derived restricted-rent underwriting value used for first-mortgage LTV sizing (72.93%) and is explicitly labeled as derived rather than a verified appraisal."
          }
        ];

  const metrics=rows=>`<div class="metrics">${rows.map(([label,value])=>`<div><span>${label}</span><strong>${value}</strong></div>`).join('')}</div>`;
  const locked=[['First<br>Mortgage','$12.20M'],['Stabilized<br>NOI','$1.05M'],['Base<br>DSCR','1.23x']];
  function advanced(w,box){
    const st=proofState[w.id];
    box.innerHTML=`<div class="proofTop"><h4>Illustrative proof · Shelton Meadows Apartments</h4><div class="tools"></div></div><div class="sample"></div>`;
    const tools=$('.tools',box), sample=$('.sample',box);
    function options(labels,fn){
      tools.innerHTML=labels.map(t=>`<button>${t}</button>`).join('');
      all('button',tools).forEach((b,i)=>b.onclick=()=>{if(labels.length>1)press(tools,i);fn(i)});
    }
    function press(group,i){all('button',group).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))}
    if(w.num==='06'){
      sample.innerHTML=metrics([['Debt service<br>coverage',''],['Underwritten<br>LTV',''],['Debt<br>yield','']])+`<div class="gauge" aria-hidden="true"><span></span><i></i><b>1.15x reference</b><output></output></div><p role="status"></p>`;
      function update(i){
        st.caseIdx=i;const c=cases[i];
        all('strong:not(.departing)',sample).forEach((el,j)=>{
          const v=[c.dscr,c.ltv,c.dy][j];
          if(el.textContent===v)return;
          const prev=el.textContent, dir=parseFloat(prev)>parseFloat(v)?-1:1;
          el.textContent=v;
          if(prev&&!reduce.matches){
            const old=el.cloneNode(false);
            old.textContent=prev;old.setAttribute('aria-hidden','true');old.className='departing';
            el.parentElement.appendChild(old);
            const timing={duration:370,easing:'cubic-bezier(.19,.76,.19,1)'};
            old.animate([{translate:'0 0',opacity:1},{translate:'0 '+(dir*70)+'%',opacity:0}],timing).onfinish=()=>old.remove();
            el.animate([{opacity:0,translate:'0 '+(-dir*70)+'%'},{opacity:1,translate:'0 0'}],timing);
          }
        });
        $('.gauge',sample).style.setProperty('--dscr',((parseFloat(c.dscr)-1.1)*500)+'%');
        $('.gauge output',sample).textContent=c.dscr;
        $('p',sample).textContent=c.note;
      }
      options(cases.map(c=>c.name),update);press(tools,st.caseIdx);update(st.caseIdx);
    }
    if(w.num==='07'){
      sample.innerHTML=`<div class="audit"><div><b>Draft excerpt · label under review</b><p>Shelton Meadows (204 units) reflects $43.26M in reconciled total capitalization and <button class="flag" aria-pressed="false">an appraised value of $16.73M</button> supporting the $12.20M first mortgage (72.93% LTV).</p></div>
        <div class="rule"><b>Locked governance rule</b><p>$16.73M is a derived restricted-rent underwriting value. It is neither a verified appraisal nor the $43.26M reconciled total capitalization.</p></div><svg class="wires" aria-hidden="true"></svg></div>
        <div class="row"><p role="status"></p><button class="fix">Approve Labeling Correction</button></div>`;
      const flag=$('.flag',sample),fix=$('.fix',sample),audit=$('.audit',sample),status=$('[role=status]',sample);
      function check(){
        flag.setAttribute('aria-pressed',st.checked);
        flag.disabled=st.corrected;
        $('b',audit).textContent=st.corrected?'Corrected draft':'Draft excerpt · label under review';
        flag.textContent=st.corrected?'a derived restricted-rent underwriting value of $16.73M (not a verified appraisal)':'an appraised value of $16.73M';
        audit.classList.toggle('checked',st.checked);
        fix.hidden=!st.checked||st.corrected;
        $('button',tools).textContent=st.corrected?'Reset Check':st.checked?'Re-run Check':'Run Consistency Check';
        status.textContent=st.corrected?'Resolved · $43.26M S&U reconciled & $16.73M accurately labeled derived':st.checked?'Flag · Derived value mislabeled as an appraisal.':'Select the $16.73M flag to compare the draft with its source.';
        if(st.corrected)$('svg',audit).innerHTML='';else tether(true);
      }
      flag.onclick=()=>{st.checked=true;check()};
      options(['Run Consistency Check'],()=>{st.checked=!st.corrected;st.corrected=false;check()});
      fix.onclick=()=>{st.corrected=true;check();$('button',tools).focus({preventScroll:true})};
      check();
    }
    if(w.num==='08'){
      function view(i){
        st.idx=i; const c=items[i];
        sample.innerHTML=`<p><b>Reviewer Comment</b> · ${c.q}</p><p>Source Basis · ${c.cite}</p>${i?'':tree()}<p><strong>Draft Response</strong> · ${c.draft}</p><div class="row"><span role="status"></span><button class="resolve"></button></div>`;
        if(!i)wireTree();
        const resolve=$('.resolve',sample);
        function approval(){
          $('[role=status]',sample).textContent=st.resolved[i]?'Author Approved':'Draft Staged for Author';
          resolve.textContent=st.resolved[i]?'Undo approval':'Approve & Mark Resolved';
        }
        resolve.onclick=()=>{st.resolved[i]=!st.resolved[i];approval()};approval();
      }
      options(items.map(c=>c.tab),view);press(tools,st.idx);view(st.idx);
    }
    if(w.num==='09'){
      const sources=[
        ['Sizing','$12.20M first mortgage (1.23x DSCR)','Debt sizing & coverage','$1.05M illustrative stabilized NOI · 72.93% LTV · 8.57% debt yield'],
        ['S&U','$43.26M reconciled capitalization','Sources & Uses','$43.26M reconciled total · $16.73M derived restricted-rent underwriting value'],
        ['Sponsor','Chris Dalton','Ownership control','6-entity schedule · Chris Dalton, Manager · Key Principal & Guarantor']
      ];
      const link=i=>`<span class="clause">${sources[i][1]}</span> <button aria-controls="source-${i}">[${sources[i][0]}]</button>`;
      sample.innerHTML=`<p class="memo">Shelton Meadows Apartments (204 units, Omaha, NE, built 1984) is structured around a ${link(0)} within ${link(1)}, sponsored under the control of ${link(2)}.</p>
        <div class="sources">${sources.map((s,i)=>`<div id="source-${i}"><small>[${s[0]}]</small><b>${s[2]}</b><p>${s[3]}</p></div>`).join('')}</div>`;
      function choose(i){
        press(sample,i);
        for(const q of ['.clause','.sources>div'])all(q,sample).forEach((e,j)=>e.classList.toggle('linked',i===j));
      }
      let pinned=0;
      all('button',sample).forEach((b,i)=>{
        b.onpointerenter=b.onfocus=()=>choose(i);b.onclick=()=>choose(pinned=i);
        b.onpointerleave=b.onblur=()=>choose(pinned);
      });choose(0);
    }
    if(w.num==='10'){
      sample.innerHTML='<p>Metric Baseline Lock · Illustrative stabilized NOI</p><div class="lock">'+metrics(locked)+'</div>';
      const toggle=document.createElement('button');tools.append(toggle);
      function snap(){
        $('.lock',sample).classList.toggle('draft',!st.locked);
        toggle.textContent=st.locked?'Show Unformatted Draft':'Apply OneShotLens v1.2 Lock';
        toggle.setAttribute('aria-pressed',st.locked);
      }
      toggle.onclick=()=>{st.locked=!st.locked;snap()};snap();
    }
  }
  function tether(draw){
    const a=$('.audit');if(!a)return;
    const svg=$('svg',a);svg.innerHTML='';
    if(!a.classList.contains('checked')||$('.flag',a).disabled)return;
    const f=bounds($('.flag',a),a),r=bounds($('.rule',a),a);
    const points=r.y>f.bottom?[[f.right,f.cy],[r.right-8,f.cy],[r.right-8,r.y-18],[r.cx,r.y-18],[r.cx,r.y]]:[[f.right,f.cy],[r.x-21,f.cy],[r.x-21,r.cy],[r.x,r.cy]];
    svg.innerHTML=wire(points,draw);
  }
  const ownership=[
    ['Shelton Meadows Preservation Associates LLC','Mortgagor'],
    ['Shelton Meadows Preservation Manager, LLC','Managing member · 0.01%'],
    ['Beta Theta Investment Fund, LP','Investor member · 99.99%'],
    ['MMK Investment Fund, LLC','Manager · 100% owner'],
    ['Beta Theta Investment Fund, LLC','100% member'],
    ['Chris Dalton','Manager · Key Principal & Guarantor']
  ];
  function tree(){
    return `<div class="tree"><svg class="wires" aria-hidden="true"></svg>${ownership.map(([t,v])=>`<button><b>${t}</b><span>${v}</span></button>`).join('')}</div><p class="treeNote" role="status"></p>`;
  }
  function wireTree(){
    const host=$('.tree'), nodes=all('button',host);let pin=-1;
    nodes.forEach((b,i)=>{
      b.onpointerenter=b.onfocus=()=>treePath(i);
      b.onclick=()=>treePath(pin=i);
      b.onpointerleave=b.onblur=()=>treePath(pin);
    });treePath(-1);
  }
  function treePath(idx,draw=true){
    const host=$('.tree');if(!host)return;
    const i=idx??Number(host.dataset.active);
    if(draw&&host.dataset.active===String(i))return;
    host.dataset.active=i;
    const nodes=all('button',host),control=[0,1,3,4,5],route=i===2?[0,2]:control;
    const boxes=nodes.map((b,j)=>{
      b.classList.toggle('terminal',draw&&i>=0&&i!==2&&j===5);
      b.classList.toggle('focusPath',i>=0&&route.includes(j));b.setAttribute('aria-pressed',i===j);return bounds(b,host);
    });
    $('svg',host).innerHTML=[[0,1],[0,2],[1,3],[3,4],[4,5]].map(([a,b],j)=>{
      const p=boxes[a],q=boxes[b],mid=(p.bottom+q.y)/2,on=i>=0&&route.includes(b);
      return wire([[p.cx,p.bottom],[p.cx,mid],[q.cx,mid],[q.cx,q.y]],draw&&on,(j<2?0:(j-1)*270),on?'hot':'base');
    }).join('');
    $('.treeNote').textContent=i===2?'Investor member · 99.99% interest. Management follows the separate managing member branch.':i<0?'Select an entity to trace its role in the ownership schedule.':'Managing member control path · Chris Dalton, Manager · Key Principal & Guarantor';
  }

  // Measured orthogonal routes with corner radii clamped to adjacent segments.
  function bounds(el,parent){
    const a=el.getBoundingClientRect(),b=parent.getBoundingClientRect(),x=a.x-b.x,y=a.y-b.y;
    return {x,y,right:x+a.width,bottom:y+a.height,cx:x+a.width/2,cy:y+a.height/2};
  }
  function route(points){
    const pts=points.filter(([x,y],i)=>!i||points[i-1][0]!==x||points[i-1][1]!==y);
    let d='M'+pts[0].join(' ');
    const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    for(let i=1;i<pts.length-1;i++){
      const a=pts[i-1],b=pts[i],c=pts[i+1];
      const r=Math.min(7,distance(a,b)/2,distance(b,c)/2);
      const toward=p=>b.map((n,k)=>n+Math.sign(p[k]-n)*r).join(' ');
      d+='L'+toward(a)+'Q'+b.join(' ')+' '+toward(c);
    }
    return d+'L'+pts.at(-1).join(' ');
  }
  function wire(points,draw=true,delay=0,cls='hot'){
    return `<g class="${cls}"><path pathLength="1" d="${route(points)}" style="--delay:${delay}ms" class="${draw?'trace':''}"/>${[points[0],points.at(-1)].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.7" fill="#FFFDF8"/>`).join('')}</g>`;
  }
  const system=$('.system'), filament=$('#filament');
  function connect(draw){
    if(indexMode){filament.innerHTML='';return}
    const pos=el=>bounds(el,system);
    const [l,r]=all('.card').map(pos);if(!l)return;
    for(const [i,rect] of [l,r].entries()){
      const dy=parseFloat(getComputedStyle(grid.children[i]).translate.split(' ')[1])||0;
      for(const key of ['y','cy','bottom'])rect[key]-=dy;
    }
    const t=pos(tabList[stage]),ctx=pos($('#disciplineContext'));
    const stacked=Math.abs(l.x-r.x)<1,spine=-11,start=ctx.y+11,fy=l.y-16;
    const branch=stacked?spine:(l.cx+r.cx)/2;
    const origin=[[t.cx,t.bottom],[t.cx,start],[spine,start],[spine,fy]];
    if(!stacked)origin.push([branch,fy]);
    let paths=wire(origin,draw);
    if(stacked){
      paths+=wire([[spine,fy],[l.cx,fy],[l.cx,l.y]],draw,245);
      paths+=wire([[spine,fy],[spine,r.cy],[r.x,r.cy]],draw,265);
    }else{
      for(const card of [l,r]) paths+=wire([[branch,fy],[card.cx,fy],[card.cx,card.y]],draw,290);
    }
    filament.innerHTML=paths;
  }
  // Architecture. Each workflow mediates only its approved input/output relationships.
  const map=$('#fullMapPanel'),board=$('#mapBoard'),toggleMap=$('#toggleMapBtn'),readout=$('#mapReadout');
  const columns=[MAP_INPUTS,ALL_WORKFLOWS.map(w=>({id:w.id,t:w.title})),[{id:'human-review',t:'Human Review'}],MAP_OUTS];
  let pinned=null,hover=null;
  function initMap(){
    columns.forEach((col,n)=>{
      const group=document.createElement('div');
      group.innerHTML=`<h4 class="mono">${['Inputs','Workflows','Gate','Deliverables'][n]}</h4><div>${col.map(item=>`<button data-node="${item.id}">${item.t}</button>`).join('')}</div>`;
      board.append(group);
    });
    all('[data-node]').forEach(b=>{
      const id=b.dataset.node;b.setAttribute('aria-pressed','false');
      b.onpointerenter=e=>{if(e.pointerType!=='touch')mapFocus(id)};
      b.onpointerleave=()=>mapFocus(pinned);
      b.onfocus=()=>mapFocus(id);
      b.onblur=()=>mapFocus(pinned);
      b.onclick=()=>{
        pinned=pinned===id?null:id;mapFocus(pinned);
        all('[data-node]').forEach(n=>n.setAttribute('aria-pressed',n.dataset.node===pinned));
      };
    });
  }
  function mapFocus(id,redraw=false){
    if(map.hidden||(!redraw&&hover===id))return;
    hover=id;
    const [inputs,caps,,outs]=columns;
  const gate='human-review';
    const visible=new Set([gate]);
    const has=(list,k)=>list.some(v=>v.id===k);
    const edges=[];
    caps.forEach((w,i)=>{
      const direct=!id||id===gate||w.id===id;
      if(!direct&&!MAP_REL[w.id].has(id))return;
      const ins=inputs.filter(n=>n.rel.includes(w.id)&&(!has(inputs,id)||n.id===id)&&(!has(outs,id)||MAP_REL[id].has(n.id)));
      const outputs=outs.filter(o=>o.rel.includes(w.id)&&(!has(outs,id)||o.id===id)&&(!has(inputs,id)||MAP_REL[id].has(o.id)));
      ins.forEach(n=>edges.push([n.id,w.id,i,0]));
      edges.push([w.id,gate,i,1]);
      outputs.forEach(o=>{if(!visible.has(o.id))edges.push([gate,o.id,outs.indexOf(o),2]);visible.add(o.id)});
      visible.add(w.id);ins.forEach(n=>visible.add(n.id));
    });
    all('[data-node]').forEach(b=>{
      b.classList.toggle('dim',!visible.has(b.dataset.node));
      b.classList.toggle('selected',b.dataset.node===id);
    });
    const coords=new Map(all('[data-node]').map(el=>[el.dataset.node,bounds(el,board)]));
    $('#mapSvg').innerHTML=edges.map(([a,b,i,level])=>{
      const p=coords.get(a),q=coords.get(b);
      const x=p.right+(q.x-p.right)*(.2+.6*i/(level===2?5:9));
      return wire([[p.right,p.cy],[x,p.cy],[x,q.cy],[q.x,q.cy]],id&&!redraw,level*205+i*12,id?'hot':'base');
    }).join('');
    const selected=columns.flat().find(n=>n.id===id);
    readout.innerHTML=selected?
      `<strong>${selected.t}</strong><span>${columns.map(c=>c.filter(n=>visible.has(n.id)).map(n=>n.t).join(', ')).filter(Boolean).join(' → ')}</span>`:
      '<strong>Trace a workflow</strong><span>Select any node to inspect its upstream inputs and authorized outputs.</span>';
    readout.scrollTop=0;
  }
  toggleMap.onclick=()=>{
    map.hidden=!map.hidden;toggleMap.setAttribute('aria-expanded',!map.hidden);
    if(!map.hidden){if(!$('[data-node]'))initMap();mapFocus(pinned,true);show(toggleMap)}
    else toggleMap.focus();
  };
  $('#reset').onclick=()=>{pinned=null;mapFocus(null,true);all('[data-node]').forEach(n=>n.setAttribute('aria-pressed',false))};
  root.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    if(!map.hidden&&(map.contains(document.activeElement)||document.activeElement===toggleMap||!opened))return toggleMap.click();
    if(opened){
      const p=$('#proofContainer');
      if(!p.hidden)return $('#toggleProofBtn').click();
      return closeSheet();
    }
    if(!map.hidden)return toggleMap.click();
    if(indexMode)indexButton.click();
  });
  // Recalculate connectors only after layout or font changes.
  let oldWidth=0,lastHeight=0;
  select(0);
  const layout=new ResizeObserver(()=>{
    const changed=oldWidth!==root.clientWidth;oldWidth=root.clientWidth;
    if(changed){moveIndicator(true);mapFocus(hover,true)}
    if(changed||lastHeight!==panel.offsetHeight)connect(false);
    lastHeight=panel.offsetHeight;
    if(changed){tether(false);treePath(undefined,false)}
  });
  layout.observe(root);
  document.fonts.ready.then(()=>{moveIndicator(true);connect(false);mapFocus(hover,true);tether(false);treePath(undefined,false)});
  once(system,()=>connect(true));
  window.addEventListener('beforeprint',()=>{mapFocus(hover,true);tether(false);treePath(undefined,false)});
  window.addEventListener('afterprint',()=>{mapFocus(hover,true);tether(false);treePath(undefined,false)});
})();
