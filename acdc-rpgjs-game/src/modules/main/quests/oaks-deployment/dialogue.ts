export const dialogue = {
    clerk: {
        unavailable: 'The deployment records are unavailable. Please try again later.',
        prerequisite: 'Visit Professor Oak in Pallet Town and choose a starter Pokémon first.',
        initial: [
            "Ah! You must be one of Oak's developers!",
            'A critical deployment package arrived, but someone selected the wrong environment.',
            'Could you take it back to Professor Oak?'
        ],
        received: ["OAK'S DEPLOYMENT PACKAGE", 'Contents unknown. Probably works in DEV.'],
        collected: 'Still carrying that package? Professor Oak is waiting in Pallet Town!',
        completed: "Thanks for delivering Oak's package! The deployment pipeline is finally green."
    },
    oak: {
        delivery: [
            'Ah! My deployment package!',
            "I've been waiting for this! The pipeline has been blocked all morning.",
            "Let's see... missing dependencies, invalid connection references...",
            'Perfect! Exactly what I expected.'
        ],
        reward: [
            'You received the ACDC CODEX!',
            'Use it to track your discoveries, Pokémon and questionable technical decisions.'
        ]
    }
} as const