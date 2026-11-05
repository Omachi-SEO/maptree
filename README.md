# Maptree

# Build Content Map Tree — A Buffer-Connected Social Content Tool

Build a polished, interactive tool called **Content Map Tree** for the Buffer ecosystem. The goal is to help users multiply one idea into a tree of related questions, content angles and AI-generated social media posts they can personalise and save to Buffer.

## 1. Core concept

Users often have one idea but struggle to turn it into enough relevant content. Content Map Tree helps them explore that idea from different angles, discover related questions and generate content for each branch.

The core workflow is:

**Enter an idea → Map it → Explore the tree → Select a sub-query → Generate or edit content → Save to Buffer drafts → Schedule through Buffer.**

Prioritise the interactive mind map and content creation experience. Do not build a generic social media management dashboard or recreate Buffer's existing publishing features.

## 2. User input

Create a clean starting screen with:

- A main text field with the placeholder: “What idea do you want to explore?”
- An optional Audience field.
- An optional Region field.
- A prominent **Map** button.

Example input:
- Idea: How to write a better LinkedIn post
- Audience: SaaS founders
- Region: United Kingdom

Audience and Region must be optional. Users should be able to enter just an idea and click Map immediately.

Use the inputs to personalise the research, related queries and generated content when provided. Do not require users to complete additional fields before mapping.

## 3. Interactive tree visualisation

After the user clicks Map, display a large, interactive, tree-shaped mind map.

The original idea should appear as the root node. From it, branch into several major topic clusters. Each cluster should expand into related questions, sub-queries and more specific content angles.

For example, mapping “How to write a better LinkedIn post” could produce branches about:
- Writing stronger hooks
- Turning work experiences into stories
- Creating engaging educational posts
- Understanding audience pain points
- Encouraging meaningful conversations

These are illustrative examples. Generate relevant branches dynamically from the user's actual input.

### Tree behaviour
- Use connected branches and clearly differentiated node levels.
- Make the root idea visually prominent.
- Allow users to expand and collapse branches.
- Make every sub-query clickable.
- Visually distinguish selected nodes.
- Support panning and zooming so larger trees remain easy to navigate.
- Keep the tree readable and organised, with sufficient space between branches.
- Provide a loading state while the tree is being generated.
- Include a way to return to the starting idea and map another query.

The tree should be the main focus of the interface, not a secondary widget buried beneath cards or tables.

## 4. Content generation for each node

When a user clicks a sub-query or content angle, open a content workspace alongside the tree or in a focused overlay.

Show:
- The selected question or topic.
- The intended audience, when supplied.
- A complete AI-generated social media post based on that specific angle.
- An editable text area.
- A button to regenerate the content.
- A button to save the content.
- A button to copy the content.
- A content-format selector where appropriate, such as LinkedIn post, X post or Instagram caption.

Generate content that directly addresses the selected sub-query. Avoid generic posts that simply repeat the original idea.

Write in a natural, conversational style suitable for the selected platform. Avoid fabricated personal experiences, statistics, customer stories and unsupported claims. Allow users to edit and personalise the draft before saving.

Keep the tree visible when possible so users can explore another branch without losing their place.

## 5. Research and query fan-out

The Map action should do more than produce random AI suggestions.

Use available web research tools to discover relevant questions, related topics and content angles. Use the original idea, audience and region as context when supplied.

Organise the results into a useful query fan-out:
- Related questions
- Common problems and challenges
- Alternative perspectives
- Practical how-to topics
- Adjacent ideas worth exploring

Use real evidence where accessible. Do not claim a question is trending or frequently discussed unless the available data supports that claim. Do not invent social media posts, audience conversations or research findings.

Distinguish between observed discussions, related queries discovered through research and AI-generated suggestions. The interface can remain simple without displaying source links prominently.

If live research is unavailable, generate clearly understood AI suggestions rather than presenting them as verified conversations.

## 6. Buffer integration

Buffer is central to this project. Use the official Buffer API for supported account and content actions.

Implement the integration so users can:
- Connect their Buffer account through the supported authentication flow.
- Select an appropriate connected channel where supported.
- Save generated content to Buffer's supported Ideas or draft workflow.
- Receive clear confirmation or error feedback.
- Continue into Buffer's existing scheduling and publishing workflow.

Use the current official API documentation to verify the available endpoints, authentication requirements and supported content actions before implementing the integration. Do not assume every channel or scheduling action is supported.

Keep API credentials and tokens secure. Never expose secrets in frontend code.

Do not recreate Buffer's calendar or scheduler. Let Buffer handle scheduling and publishing through its existing capabilities.

## 7. Design system

Use a modern, polished visual style inspired by Buffer, with two primary colour families:

- **Light purple:** for the mind map, selected nodes, secondary surfaces and subtle highlights.
- **Buffer-inspired green:** for the main Map button, primary actions, confirmation states and important interactive elements.

Use a soft, light background, dark readable text, rounded nodes and panels, subtle borders and restrained shadows.

The result should feel friendly, creative and focused. Avoid excessive gradients, neon colours, visual clutter or too many competing accent colours.

Make the tree visually satisfying to explore while keeping the content editor comfortable to read and use.

## 8. Implementation requirements

Build this as a functional product, not just a static mockup.

- Use reusable components for tree nodes, branches, content panels and action buttons.
- Make the tree data-driven so different ideas generate different structures.
- Persist saved maps and generated content so users can revisit them.
- Separate the mind-map data from the research provider so the tree remains usable if a research service becomes unavailable.
- Implement real AI generation and research integrations where configured.
- Implement real Buffer API actions rather than simulated save buttons.
- Keep loading, empty, success and error states clear.
- Make the interface responsive.

If an integration requires credentials or account access that has not been configured, build the appropriate connection flow and explain what is needed. Do not silently substitute fake data for live integrations.

## 9. Build in stages

First, create the core interface and interactive tree using clearly labelled sample data. Ensure that clicking a sub-query opens its content workspace and that the user can edit generated content.

Next, implement the real query fan-out and AI content generation.

Then connect Buffer using the official API and test saving content to the user's account.

Before implementing external integrations, explain any technical limitations or missing credentials. Do not claim that the tool appears natively inside Buffer unless Buffer supports the required extension or embedding mechanism.

The finished product should make one thing feel effortless: **turn one idea into a whole tree of useful social content, then move the best ideas into Buffer.**

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://maptree.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/5b8b4ea7-1aae-4689-83cd-8b426d846d8d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
