export const services = [
  {
    id: 'digital-marketing',
    title: 'Digital Marketing',
    intro: 'Reach the right audience and give them a reason to act. We connect channel strategy, campaigns and the day-to-day work of growing a brand.',
    items: [
      ['Social Media Management', 'Plan calendars, publish consistently and manage conversations across your social channels.'],
      ['Social Media Growth', 'Use audience research, content experiments and performance reviews to build an engaged following.'],
      ['Paid Advertising', 'Plan and manage paid campaigns around clear goals, with creative testing and budget reviews.'],
      ['Product & Brand Promotion', 'Create campaigns for product launches, seasonal offers and brand awareness.'],
      ['Digital Marketing Strategy', 'Define your audience, positioning, channel priorities and the metrics that will guide decisions.'],
    ],
  },
  {
    id: 'content-production',
    title: 'Content Production',
    intro: 'Create content with a consistent point of view, from the first edit to the final post.',
    items: [
      ['Video Editing', 'Turn raw footage into clear, paced edits with sound, captions and graphics suited to each platform.'],
      ['Short-Form Content (Reels, Shorts)', 'Develop hooks, scripts and vertical edits for Reels, Shorts and other short-form channels.'],
      ['Long-Form Content', 'Structure and edit explainers, interviews and longer videos around a clear story.'],
      ['Graphic Design & Carousel Posts', 'Design branded social graphics and swipeable posts that make ideas easier to follow.'],
      ['AI Content Creation', 'Use AI to develop concepts and variations, with human review for accuracy and brand fit.'],
    ],
  },
  {
    id: 'software-development',
    title: 'Software Development',
    intro: 'Build the websites, apps and internal tools your customers and team need.',
    items: [
      ['Website Development', 'Build responsive websites that communicate your offer and make the next step clear.'],
      ['Mobile App Development', 'Design and develop mobile experiences around the tasks people need to complete on the go.'],
      ['Web Application Development', 'Build browser-based applications for customer workflows, dashboards and portals.'],
      ['Custom Software & Tools', 'Create software for workflows that off-the-shelf products cannot support cleanly.'],
      ['Business Automation', 'Connect existing tools and automate repetitive handoffs, updates and data entry.'],
    ],
  },
  {
    id: 'ai-solutions',
    title: 'AI Solutions',
    intro: 'Put AI to work in workflows with a defined purpose, using the right data and clear checkpoints for human review.',
    items: [
      ['AI Integration', 'Add AI capabilities to existing products and workflows through APIs and integrations.'],
      ['AI Agents & Chatbots', 'Build assistants for tasks such as answering support questions or guiding users through a process.'],
      ['RAG & Knowledge Base Systems', 'Connect assistants to approved documents so answers can draw on relevant source material.'],
      ['Custom AI Systems', 'Develop AI features around your use case, with evaluation suited to the work they perform.'],
      ['AI Workflow Automation', 'Automate steps such as document classification, summarization and routing, with review where needed.'],
    ],
  },
]

export const servicePath = service => `/services/${service.id}`
export const itemId = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')
export const serviceItemPath = (service, name) => `${servicePath(service)}/${itemId(name)}`
