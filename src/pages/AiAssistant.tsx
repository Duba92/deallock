import { PhasePending } from '@/components/layout/PhasePending';

const AiAssistant = () => (
    <PhasePending
        eyebrow="AI Deal Assistant"
        title="Describe your deal in plain language"
        description="The assistant turns your message into a structured deal for you to review. You always sign the transaction yourself."
        phase="Phase 7 · AI integration"
        planned={[
            'Free built-in parser that works in the browser with no API key.',
            'Optional upgrade through the Vercel function api/parse-deal.js using a free-tier AI key stored only on the server.',
            'Extracted fields go into the Create Deal review screen. Nothing is signed automatically.',
        ]}
    />
);

export default AiAssistant;
