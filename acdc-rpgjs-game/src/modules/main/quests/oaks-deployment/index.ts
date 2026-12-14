export const oaksDeployment = {
    id: 'oaks-deployment',
    title: "Oak's Deployment Package",
    scope: 'player',
    prerequisite: 'starter-selected',
    stages: ['not-started', 'collected', 'completed'],
    reward: 'acdc-codex'
} as const

export type OaksDeploymentStage = typeof oaksDeployment.stages[number]

export function isCodexUnlocked(stage: OaksDeploymentStage) {
    return stage === 'completed'
}

export { onMartClerkAction, onOakAction } from './events'