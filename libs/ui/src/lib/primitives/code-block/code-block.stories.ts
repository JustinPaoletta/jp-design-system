import {
  componentWrapperDecorator,
  type Meta,
  type StoryObj,
} from '@storybook/angular';
import { expect } from 'storybook/test';
import { JpCodeBlock } from './code-block';
const meta: Meta<JpCodeBlock> = {
  title: 'Primitives/Content/Code Block',
  component: JpCodeBlock,
  decorators: [
    componentWrapperDecorator(
      (story) =>
        `<div style="max-inline-size:48rem;margin:var(--jp-space-lg) auto">${story}</div>`,
    ),
  ],
  parameters: { layout: 'padded' },
  args: {
    label: 'Discovery Day educators',
    language: 'TypeScript',
    code: `const educators = [
  { educator: 'Maya Chen', position: 'Planetarium educator' },
  { educator: 'Samira Reed', position: 'River Lab educator' },
  { educator: 'Nora Patel', position: 'Program coordinator' },
];

const names = educators.map(({ educator }) => educator);`,
  },
};
export default meta;
type Story = StoryObj<JpCodeBlock>;
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector('code .syntax-keyword'),
    ).toHaveTextContent('const');
    await expect(
      canvasElement.querySelector('code .syntax-string'),
    ).toHaveTextContent("'Maya Chen'");
  },
};
export const Readonly: Story = { args: { copyable: false } };
export const LiteralMarkup: Story = {
  args: {
    label: 'HTML example',
    language: 'HTML',
    code: '<jp-button>Save visit notes</jp-button>',
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('code')).toHaveTextContent(
      '<jp-button>Save visit notes</jp-button>',
    );
    await expect(canvasElement.querySelector('pre jp-button')).toBeNull();
  },
};

export const Json: Story = {
  args: {
    label: 'Discovery Day summary',
    language: 'JSON',
    code: `{
  "event": "Discovery Day",
  "galleries": { "checkIns": 470 },
  "labs": { "checkIns": 314 },
  "final": true
}`,
  },
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector('code .syntax-number'),
    ).toHaveTextContent('7');
    await expect(
      canvasElement.querySelector('code .syntax-keyword'),
    ).toHaveTextContent('true');
  },
};
export const PlainText: Story = {
  args: { highlight: false },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('code span')).toHaveLength(1);
    await expect(
      canvasElement.querySelector('code .syntax-keyword'),
    ).toBeNull();
    await expect(canvasElement.querySelector('code')).toHaveTextContent(
      'const names',
    );
  },
};
