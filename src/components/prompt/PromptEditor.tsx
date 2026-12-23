import { chromeExamples } from '../../lib/chrome-workflows';
import example from './remover-example.json';
import { useCopyOffer } from './useCopyOffer';
import { useEffect, useRef, useState } from 'react';
import { promptParts, type Template } from '../../lib/library';
import { checkVariableFit } from '../../lib/assist';
import { TOOL_DISPLAY_NAMES as tools } from '../../lib/constants';
import Icon from '../ui/Icon';
import { Copy, More, PromptBox } from './Controls';

const guideExample = {
  AUDIENCE: 'People who write on the go',
  FORMAT: 'Product update',
  DRAFT: 'Our latest innovation empowers creators to unlock seamless productivity wherever inspiration strikes. You can save a draft offline. It syncs when you reconnect.',
};

export default function PromptEditor({
  p,
  builder = false,
  toolUrl,
}: {
  p: Template;
  builder?: boolean;
  toolUrl?: string;
}) {
  const { copied, offer } = useCopyOffer();
  const [values, setValues] = useState<Record<string, string>>({});
  const [hints, setHints] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState('');
  const chromeExample = chromeExamples.find(item => item.slug === p.slug);
  const remover = p.slug === 'ai-slop-remover';
  type Field = HTMLInputElement | HTMLTextAreaElement;
  const fields = useRef(new Map<string, Field>());
  useEffect(() => {
    // The server-rendered fields can receive input before React handles changes.
    const early: Record<string, string> = {};
    for (const [name, input] of fields.current) {
      if (input.value) early[name] = input.value;
    }
    if (Object.keys(early).length) {
      setValues((current) => ({ ...early, ...current }));
    } else if (remover && !builder && location.hash === '#guide-example') {
      setValues(guideExample);
    }
  }, [remover, builder]);
  const parts = promptParts(p, values);
  const text = parts.map((part) => part.text).join('');
  const filled = (name: string) => Boolean(values[name]?.trim());
  const count = p.variables.filter((v) => filled(v.name)).length;
  function edit(name: string) {
    const input = fields.current.get(name);
    input?.focus({ preventScroll: true });
    input?.scrollIntoView({ block: 'nearest' });
  }
  async function check(v: Template['variables'][number], value: string) {
    if (!builder || !value.trim() || value.trim() === v.example) return;
    const fits = await checkVariableFit({
      promptTitle: p.title,
      variableName: v.name,
      variableDescription: v.description,
      example: v.example,
      value: value.trim(),
    });
    if (fits !== null && fits < 0.25 && fields.current.get(v.name)?.value === value)
      setHints((old) => ({ ...old, [v.name]: value }));
  }
  const parameters = (
    <section className="form stack parameters" aria-label="Customize Variables">
      <div className="between">
        <h2>Customize Variables</h2>
        <span className="sm muted" data-progress aria-live="polite">
          {count} / {p.variables.length}
        </span>
      </div>
      <div className="segments" aria-hidden="true">
        {p.variables.map((v) => (
          <i key={v.name} className={filled(v.name) ? 'complete' : ''} />
        ))}
      </div>
      {p.slug === 'logo-concept-generator' && (
        <div className="draft-guide sm">
          <p>Try a one-color mark for a bike repair shop. Then change only the color and check whether the shape still reads at 16 pixels.</p>
          <button
            type="button"
            className="link"
            disabled={Object.values(values).some(Boolean)}
            onClick={() => {
              setValues({
                BRAND_NAME: 'Spoke Works',
                BRAND_PERSONALITY: 'Neighborhood bicycle repair shop, practical and friendly',
                STYLE_DIRECTION: 'A single wheel with a wrench cut out of the hub, bold silhouette',
                COLOR_PREFERENCES: 'Solid black on white, no gradients or shadows',
              });
              edit('BRAND_NAME');
            }}
          >
            Try the bike shop brief
          </button>
          <p><a className="link" href="/best/image-generation-prompts/">Compare square and wide image prompts</a></p>
        </div>
      )}
      {remover && (
        <div className="draft-guide sm" id={builder ? undefined : 'guide-example'}>
          {values.DRAFT === guideExample.DRAFT ? (
            <p role="status">Example ready. Copy the prompt into your chat. Check that the edit keeps both offline saving and syncing on reconnect.</p>
          ) : (
            <p>Paste your draft with paragraph breaks. Copy the filled prompt into your chat, then check names, figures and quotes against your original.</p>
          )}
          <button
            type="button"
            className="link"
            disabled={Object.values(values).some(Boolean)}
            onClick={() => {
              setValues(example.fields);
              edit('DRAFT');
            }}
          >
            Try a sample draft
          </button>
          <details>
            <summary>See a separate email example</summary>
            <strong>Original</strong>
            <p>{example.fields.DRAFT}</p>
            <strong>Revision</strong>
            <p>{example.revision}</p>
          </details>
        </div>
      )}
      {p.variables.map((v) => {
        const draft = (remover && v.name === 'DRAFT') || (p.slug === 'ai-slop-detector' && v.name === 'TEXT');
        const props = {
          name: v.name,
          placeholder: '[' + v.name + ']',
          autoComplete: 'off',
          ref: (el: Field | null) => {
            if (el) fields.current.set(v.name, el);
            else fields.current.delete(v.name);
          },
          value: values[v.name] ?? '',
          onChange: (e: React.ChangeEvent<Field>) => {
            const value = e.currentTarget.value;
            setValues((current) => ({ ...current, [v.name]: value }));
          },
          onFocus: () => setEditing(v.name),
          onBlur: (e: React.FocusEvent<Field>) => {
            setEditing('');
            if (!draft) void check(v, e.currentTarget.value);
          },
        };
        return (
          <label key={v.name}>
            <span>{v.description}</span>
            {draft ? <textarea rows={8} {...props} /> : <input {...props} />}
            <small className="muted sm">
              {draft
                ? 'Only the template is bookmarked. Keep your own copy of the draft.'
                : 'e.g., ' + v.example}
            </small>
            {hints[v.name] && hints[v.name] === values[v.name] && (
              <small role="status">Check that this value matches the example.</small>
            )}
          </label>
        );
      })}
      <div className="between reset-line">
        <button
          className="sm link"
          disabled={!Object.values(values).some(Boolean)}
          onClick={() => {
            setValues({});
            setHints({});
          }}
        >
          Reset to defaults
        </button>
        {count > 0 && (
          <span data-custom>
            <Copy p={p} text={text} onSuccess={() => copied(p.slug)} />
          </span>
        )}
      </div>
    </section>
  );
  const suggestion = offer(p.slug);
  const output = (
    <div className="output">
      {!builder && p.variables.length > 0 && (
        <button
          className="inline sm link"
          data-edit
          onClick={() => edit((p.variables.find((v) => !filled(v.name)) ?? p.variables[0]).name)}
        >
          <Icon name="sliders" />
          Customize Variables
          <Icon name="down" />
        </button>
      )}
      <PromptBox
        onSuccess={() => copied(p.slug)}
        p={p}
        text={text}
        title={builder ? 'Preview & Copy' : 'Prompt'}
      >
        {parts.map(({ name, text }, i) =>
          name ? (
            <button
              key={i}
              type="button"
              className={'slot' + (filled(name) ? ' filled' : '') + (editing === name ? ' editing' : '')}
              aria-label={'Edit [' + name + ']'}
              onClick={() => edit(name)}
            >
              {text}
            </button>
          ) : (
            text
          ),
        )}
      </PromptBox>
      {suggestion}
      <div className="between actions">
        <More href={builder ? '/prompts/' + p.slug + '/' : '/prompt-builder/?prompt=' + p.slug}>
          {builder ? 'View full prompt page' : 'Prompt Builder'}
        </More>
        {!suggestion && (
          <a
            className="inline sm link"
            href={chromeExample ? `/extension/#${chromeExample.anchor}` : '/extension/'}
            data-extension-placement={builder ? 'prompt-builder' : 'prompt-detail'}
          >
            <Icon name="panel" />
            {chromeExample?.link ?? 'AI Prompt Index for Chrome'}
          </a>
        )}
        {toolUrl && (
          <a
            className="inline sm link"
            href={toolUrl}
            target="_blank"
            rel="noopener noreferrer sponsored"
            data-outbound-tool-slug={p.tool}
            data-outbound-tool-destination="official_site"
          >
            Open in {tools[p.tool]}
            <Icon name="arrow" />
          </a>
        )}
      </div>
    </div>
  );
  return builder ? (
    <div className="workbench builder">
      {parameters}
      {output}
    </div>
  ) : (
    <>
      {output}
      {parameters}
    </>
  );
}
