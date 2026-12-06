export * as motion from '../tokens/motion';
export * as audio from '../tokens/audio';
export * from '../tokens/audio';
export * from '../tokens/motion';

/* Phase 6A — kinetic core */
export { SpringValue, Spring2D, createSpring, SPRING_PHYSICS } from '../tokens/physics';
export type {
  SpringPhysics,
  SpringPhysicsName,
  SpringConfig,
  SpringValueOptions,
  Spring2DOptions,
  Vec2,
} from '../tokens/physics';
export {
  fxTransition,
  supportsViewTransitions,
  setViewTransitionName,
  viewTransitionStyles,
} from '../tokens/view-transitions';
export type { FxTransitionOptions } from '../tokens/view-transitions';

/* Phase 6B — first-class agent-state grammar */
export {
  AGENT_STATES,
  normalizeAgentState,
  agentStateStyles,
  syncAgentState,
} from '../tokens/agent-state';
export type { AgentState, SyncAgentStateOptions } from '../tokens/agent-state';
