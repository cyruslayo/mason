import type { Meta, StoryObj } from '@storybook/html-vite';

import '../tokens/tokens.css';
import { SpringValue } from '../tokens/physics';
import { fxTransition, setViewTransitionName, viewTransitionStyles } from '../tokens/view-transitions';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

/* Inject the view-transition stylesheet once for the morph stories. */
if (typeof document !== 'undefined' && !document.getElementById('fx-vt-styles')) {
  const style = document.createElement('style');
  style.id = 'fx-vt-styles';
  style.textContent = viewTransitionStyles;
  document.head.append(style);
}

const meta = {
  title: 'Foundations/Kinetic Engine',
  tags: ['autodocs'],
} satisfies Meta;

export default meta;
type Story = StoryObj;

/* ------------------------------------------------------------------ *
 * 1 · Interruptible Spring Lab
 * ------------------------------------------------------------------ */

export const InterruptibleSpringLab: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '18px' });

    const rail = document.createElement('div');
    rail.style.position = 'relative';
    rail.style.height = '180px';
    rail.style.borderRadius = 'var(--fx-radius-md, 10px)';
    rail.style.background = 'var(--fx-surface-elevated)';
    rail.style.border = '1px solid var(--fx-border)';
    rail.style.overflow = 'hidden';

    const puck = document.createElement('div');
    puck.style.position = 'absolute';
    puck.style.top = '50%';
    puck.style.left = '0';
    puck.style.width = '44px';
    puck.style.height = '44px';
    puck.style.marginTop = '-22px';
    puck.style.borderRadius = '12px';
    puck.style.background = 'var(--fx-accent)';
    puck.style.boxShadow = '0 0 0 1px rgba(255,255,255,0.2), 0 8px 28px var(--fx-accent-glow)';
    puck.style.willChange = 'transform';
    rail.append(puck);

    const maxX = (): number => Math.max(0, rail.clientWidth - puck.offsetWidth);

    const readout = document.createElement('div');
    readout.style.display = 'flex';
    readout.style.gap = '18px';
    readout.style.fontFamily = 'var(--fx-font-mono)';
    readout.style.fontSize = '0.8125rem';
    readout.style.fontVariantNumeric = 'tabular-nums';
    readout.style.color = 'var(--fx-ink)';

    const valueEl = document.createElement('span');
    const velocityEl = document.createElement('span');
    const targetEl = document.createElement('span');
    readout.append(valueEl, velocityEl, targetEl);

    let target = 100;
    const spring = new SpringValue(0, {
      preset: 'spatial',
      restDelta: 0.01,
      restVelocity: 0.01,
      onUpdate: (value, velocity) => {
        puck.style.transform = `translateX(${(value / 100) * maxX()}px)`;
        valueEl.textContent = `value ${value.toFixed(2)}`;
        velocityEl.textContent = `velocity ${velocity.toFixed(2)}`;
        targetEl.textContent = `target ${target}`;
      },
      onRest: (value) => {
        valueEl.textContent = `value ${value.toFixed(2)} (rest)`;
        velocityEl.textContent = 'velocity 0.00';
      },
    });
    targetEl.textContent = `target ${target}`;

    const drive = (next: number): void => {
      target = next;
      targetEl.textContent = `target ${target}`;
      spring.setTarget(next);
    };

    const controls = document.createElement('div');
    controls.style.display = 'flex';
    controls.style.flexWrap = 'wrap';
    controls.style.gap = '10px';

    const makeButton = (label: string, onClick: () => void): HTMLButtonElement => {
      const button = document.createElement('button');
      button.textContent = label;
      button.style.padding = '8px 14px';
      button.style.borderRadius = '8px';
      button.style.border = '1px solid var(--fx-border-strong)';
      button.style.background = 'var(--fx-surface-hover)';
      button.style.color = 'var(--fx-ink)';
      button.style.font = 'inherit';
      button.style.cursor = 'pointer';
      button.addEventListener('click', onClick);
      return button;
    };

    controls.append(
      makeButton('→ 100', () => drive(100)),
      makeButton('→ 0', () => drive(0)),
      makeButton('→ 50', () => drive(50)),
    );

    /* Rapid reversal: interrupt a 0 → 100 flight partway and assert the
       velocity is still positive at the moment of reversal. */
    const proof = document.createElement('div');
    proof.style.fontFamily = 'var(--fx-font-mono)';
    proof.style.fontSize = '0.75rem';
    proof.style.lineHeight = '1.5';
    proof.style.color = 'var(--fx-ink-muted)';
    proof.style.whiteSpace = 'pre-wrap';

    const reversal = makeButton('Rapid reversal test', async () => {
      spring.snap(0);
      await new Promise((r) => setTimeout(r, 30));
      drive(100);
      // Let it get moving, then reverse mid-flight.
      await new Promise((r) => setTimeout(r, 180));
      const before = spring.velocity;
      drive(0);
      const after = spring.velocity;
      proof.textContent =
        `mid-flight reversal:\n  velocity before = ${before.toFixed(3)}\n` +
        `  velocity after  = ${after.toFixed(3)}  (conserved ⇒ no teleport)\n` +
        `  positive before reversal: ${before > 0}`;

      await new Promise<void>((resolve) => {
        const started = performance.now();
        const poll = (): void => {
          if (spring.isSettled || performance.now() - started > 3000) resolve();
          else requestAnimationFrame(poll);
        };
        requestAnimationFrame(poll);
      });
      proof.textContent += `\n  settled to ${spring.value.toFixed(2)}`;
    });
    controls.append(reversal);

    /* Slider that drives the target continuously. */
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '100';
    slider.value = '100';
    slider.style.width = '100%';
    slider.addEventListener('input', () => drive(Number(slider.value)));

    wrapper.append(
      caption('interruptible · velocity-preserving · RK-substepped'),
      rail,
      readout,
      controls,
      slider,
      proof,
    );

    requestAnimationFrame(() => {
      puck.style.transform = 'translateX(0px)';
      drive(100);
    });

    // Expose a verification handle so the headless harness can drive the same
    // SpringValue instance the lab renders (the bundle has no source module).
    (window as unknown as Record<string, unknown>).__fxSpringLab = {
      getSpring: () => spring,
      drive,
      snapshot: () => ({
        value: spring.value,
        velocity: spring.velocity,
        target: spring.target,
        isSettled: spring.isSettled,
      }),
      setTarget: (next: number, initialVelocity?: number) => {
        target = next;
        targetEl.textContent = `target ${target}`;
        spring.setTarget(next, initialVelocity);
      },
      /** Synchronous reduced-motion probe: constructs a fresh spring. */
      reducedMotionProbe: () => {
        let updated: number | null = null;
        let rested: number | null = null;
        const probe = new SpringValue(0, {
          onUpdate: (v) => {
            updated = v;
          },
          onRest: (v) => {
            rested = v;
          },
        });
        probe.setTarget(42);
        const sync = {
          value: probe.value,
          velocity: probe.velocity,
          updated,
          rested,
        };
        probe.impulse(500);
        return { sync, afterImpulse: { value: probe.value, velocity: probe.velocity } };
      },
    };

    return wrapper;
  },
};

/* ------------------------------------------------------------------ *
 * 2 · View Transitions Morph
 * ------------------------------------------------------------------ */

export const ViewTransitionsMorph: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '18px' });

    const grid = document.createElement('div');
    grid.style.display = 'grid';
    grid.style.gridTemplateColumns = 'repeat(3, 1fr)';
    grid.style.gap = '14px';
    grid.style.width = '100%';

    const palette = ['#5e6ad2', '#e5613a', '#30a46c', '#f5a623', '#22b8cf', '#c44ad2'];
    let order = [0, 1, 2, 3, 4, 5];
    let expanded = -1;

    const render = (): void => {
      grid.replaceChildren();
      for (const id of order) {
        const card = document.createElement('button');
        card.type = 'button';
        card.style.position = 'relative';
        card.style.height = expanded === id ? '220px' : '110px';
        card.style.borderRadius = 'var(--fx-radius-lg, 14px)';
        card.style.border = '1px solid var(--fx-border)';
        card.style.background = palette[id];
        card.style.color = '#fff';
        card.style.font = 'inherit';
        card.style.fontWeight = '600';
        card.style.cursor = 'pointer';
        card.style.transition = 'height 200ms ease';
        card.dataset.id = String(id);
        card.textContent = expanded === id ? `Card ${id + 1} · expanded` : `Card ${id + 1}`;
        setViewTransitionName(card, expanded === id ? 'fx-vt-morph' : null);
        card.addEventListener('click', () => {
          void fxTransition(() => {
            expanded = expanded === id ? -1 : id;
            render();
          });
        });
        grid.append(card);
      }
    };
    render();

    const shuffle = (): void => {
      void fxTransition(() => {
        order = order.slice().sort(() => Math.random() - 0.5);
        render();
      });
    };

    const rapid = (): void => {
      // Two transitions back-to-back — the second supersedes the first; the
      // helper must swallow the skipped `ready` / `finished` rejections.
      void fxTransition(() => {
        order = order.slice().reverse();
        render();
      });
      void fxTransition(() => {
        order = order.slice().sort(() => Math.random() - 0.5);
        render();
      });
    };

    const controls = document.createElement('div');
    controls.style.display = 'flex';
    controls.style.gap = '10px';
    const makeButton = (label: string, onClick: () => void): HTMLButtonElement => {
      const button = document.createElement('button');
      button.textContent = label;
      button.style.padding = '8px 14px';
      button.style.borderRadius = '8px';
      button.style.border = '1px solid var(--fx-border-strong)';
      button.style.background = 'var(--fx-surface-hover)';
      button.style.color = 'var(--fx-ink)';
      button.style.font = 'inherit';
      button.style.cursor = 'pointer';
      button.addEventListener('click', onClick);
      return button;
    };
    controls.append(makeButton('Shuffle', shuffle), makeButton('Rapid double-trigger', rapid));

    wrapper.append(
      caption('view transitions · click a card to morph · shuffle reorders'),
      grid,
      controls,
    );
    return wrapper;
  },
};

/* ------------------------------------------------------------------ *
 * 3 · OKLCH Optical Accent Switcher
 * ------------------------------------------------------------------ */

const ACCENTS: ReadonlyArray<{ name: string; color: string }> = [
  { name: 'Indigo', color: '#5e6ad2' },
  { name: 'Vermilion', color: '#e5613a' },
  { name: 'Emerald', color: '#30a46c' },
  { name: 'Amber', color: '#f5a623' },
  { name: 'Cyan', color: '#22b8cf' },
];

export const OklchOpticalAccentSwitcher: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '18px' });
    const host = document.createElement('div');
    host.style.width = '100%';

    const buildMatrix = (accent: string): HTMLElement =>
      themeMatrix((theme) => {
        const panel = document.createElement('div');
        panel.style.display = 'grid';
        panel.style.gridTemplateColumns = '1fr 1fr';
        panel.style.gap = '10px';
        panel.style.width = '100%';
        panel.style.setProperty('--fx-accent', accent);

        const swatch = document.createElement('div');
        swatch.style.gridColumn = '1 / -1';
        swatch.style.display = 'flex';
        swatch.style.alignItems = 'center';
        swatch.style.justifyContent = 'space-between';
        swatch.style.padding = '14px 16px';
        swatch.style.borderRadius = '12px';
        swatch.style.border = '1px solid var(--fx-accent-glow)';
        swatch.style.background = 'var(--fx-accent-subtle)';
        swatch.style.color = 'var(--fx-ink)';
        swatch.innerHTML =
          '<strong style="font-size:0.9rem;">Accent surface</strong>' +
          '<span style="font-family:var(--fx-font-mono);font-size:0.7rem;color:var(--fx-ink-muted);">' +
          theme +
          '</span>';
        panel.append(swatch);

        const agentStates: ReadonlyArray<[string, string]> = [
          ['thinking', 'var(--fx-agent-thinking)'],
          ['streaming', 'var(--fx-agent-streaming)'],
          ['updated', 'var(--fx-agent-updated)'],
          ['approval', 'var(--fx-agent-approval)'],
        ];
        for (const [label, color] of agentStates) {
          const chip = document.createElement('div');
          chip.style.display = 'flex';
          chip.style.alignItems = 'center';
          chip.style.gap = '8px';
          chip.style.fontSize = '0.75rem';
          chip.style.color = 'var(--fx-ink-muted)';
          const dot = document.createElement('span');
          dot.style.width = '12px';
          dot.style.height = '12px';
          dot.style.borderRadius = '50%';
          dot.style.background = color;
          dot.style.boxShadow = '0 0 10px ' + color;
          chip.append(dot, label);
          panel.append(chip);
        }

        const ring = document.createElement('div');
        ring.dataset.probe = 'ring';
        ring.style.gridColumn = '1 / -1';
        ring.style.padding = '10px 14px';
        ring.style.borderRadius = '8px';
        ring.style.background = 'var(--fx-surface-elevated)';
        ring.style.boxShadow = 'var(--fx-ring)';
        ring.style.fontSize = '0.75rem';
        ring.style.color = 'var(--fx-ink)';
        ring.textContent = 'focus ring derived from --fx-accent-glow';
        panel.append(ring);

        return panel;
      });

    const render = (accent: string): void => {
      host.replaceChildren(buildMatrix(accent));
    };
    render(ACCENTS[0].color);

    const buttons = document.createElement('div');
    buttons.style.display = 'flex';
    buttons.style.flexWrap = 'wrap';
    buttons.style.gap = '10px';
    for (const accent of ACCENTS) {
      const button = document.createElement('button');
      button.textContent = accent.name;
      button.style.display = 'inline-flex';
      button.style.alignItems = 'center';
      button.style.gap = '8px';
      button.style.padding = '8px 14px';
      button.style.borderRadius = '8px';
      button.style.border = '1px solid var(--fx-border-strong)';
      button.style.background = 'var(--fx-surface-hover)';
      button.style.color = 'var(--fx-ink)';
      button.style.font = 'inherit';
      button.style.cursor = 'pointer';
      const dot = document.createElement('span');
      dot.style.width = '12px';
      dot.style.height = '12px';
      dot.style.borderRadius = '50%';
      dot.style.background = accent.color;
      button.append(dot, accent.name);
      button.addEventListener('click', () => render(accent.color));
      buttons.append(button);
    }

    wrapper.append(
      caption('override one --fx-accent · glow, subtle, ring & agent states derive via OKLCH'),
      buttons,
      host,
    );
    return wrapper;
  },
};
