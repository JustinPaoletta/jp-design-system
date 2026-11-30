import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import {
  JpButton,
  JpCard,
  JpPageHeader,
  JpTreeView,
  JpTreeTable,
  type JpTreeNode,
  type JpTreeTableRow,
  type JpTreeTableColumn,
} from '@jp-design-system/ui';

export const HIERARCHY_ASSETS: readonly JpTreeNode[] = [
  {
    key: 'brand',
    label: 'Museum documents',
    children: [
      {
        key: 'logos',
        label: 'Program schedules',
        children: [
          {
            key: 'wordmark',
            label: 'Floor-map.svg',
            description: 'Scheduled programs, vector file',
          },
          { key: 'symbol', label: 'Light-lab.svg' },
        ],
      },
      { key: 'typography', label: 'Visitor-guide.pdf' },
    ],
  },
  {
    key: 'product',
    label: 'Booking records',
    children: [
      { key: 'icons', label: 'Room-signs.svg' },
      { key: 'illustrations', label: 'Exhibit-map.svg' },
    ],
  },
  {
    key: 'shared',
    label: 'Archive guides',
    hasChildren: true,
    loadState: 'idle',
  },
  {
    key: 'archived',
    label: 'Previous events',
    disabled: true,
    description: 'Access is restricted',
  },
];

export const HIERARCHY_PROJECTS: readonly JpTreeTableRow[] = [
  {
    key: 'website',
    label: 'Riverbend Science Museum',
    cells: { owner: 'Devon Brooks', status: 'Scheduled', hours: 26 },
    children: [
      {
        key: 'design',
        label: 'Gallery team',
        cells: { owner: 'Samira Reed', status: 'Scheduled', hours: 14 },
        children: [
          {
            key: 'landing',
            label: 'River Lab',
            cells: { owner: 'Nora Patel', status: 'Scheduled', hours: 6 },
          },
          {
            key: 'checkout',
            label: 'Light Lab',
            cells: { owner: 'Avery Kim', status: 'Scheduled', hours: 5 },
          },
          {
            key: 'catchers',
            label: 'Visitor services',
            cells: { owner: 'Casey Rivera', status: 'Scheduled', hours: 2 },
          },
          {
            key: 'dh',
            label: 'River Lab educator',
            cells: { owner: 'Samira Reed', status: 'Scheduled', hours: 1 },
          },
        ],
      },
      {
        key: 'engineering',
        label: 'Planetarium team',
        cells: { owner: 'Maya Chen', status: 'Scheduled', hours: 12 },
      },
    ],
  },
  {
    key: 'legacy',
    label: '2025 archive',
    disabled: true,
    cells: { owner: '—', status: 'Archived', hours: '—' },
  },
];

@Component({
  selector: 'app-hierarchy-page',
  imports: [JpButton, JpCard, JpPageHeader, JpTreeView, JpTreeTable],
  templateUrl: './hierarchy.page.html',
  styleUrl: './hierarchy.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HierarchyPage {
  private readonly destroyRef = inject(DestroyRef);
  private timer: ReturnType<typeof setTimeout> | null = null;
  private loadAttempts = 0;
  readonly assets = signal(HIERARCHY_ASSETS);
  readonly folders = signal<string[]>(['brand', 'logos']);
  readonly selectedAsset = signal<string | null>(null);
  readonly opened = signal('');
  readonly assetName = computed(() => {
    const find = (nodes: readonly JpTreeNode[]): string | null => {
      for (const node of nodes) {
        if (node.key === this.selectedAsset()) return node.label;
        const result = find(node.children ?? []);
        if (result) return result;
      }
      return null;
    };
    return find(this.assets()) ?? 'No museum document selected';
  });
  readonly projects = HIERARCHY_PROJECTS;
  readonly columns: readonly JpTreeTableColumn[] = [
    { key: 'owner', header: 'Program lead' },
    { key: 'status', header: 'Status' },
    { key: 'hours', header: 'Educators', align: 'end' },
  ];
  readonly expandedProjects = signal<string[]>(['website']);
  readonly selectedProjects = signal<string[]>([]);
  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.timer !== null) clearTimeout(this.timer);
    });
  }
  load(node: JpTreeNode): void {
    if (node.key !== 'shared' || node.loadState === 'loading') return;
    this.loadAttempts += 1;
    this.updateShared({ loadState: 'loading' });
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.timer = null;
      if (this.loadAttempts === 1) this.updateShared({ loadState: 'error' });
      else
        this.updateShared({
          loadState: 'loaded',
          children: [
            { key: 'shared-colors', label: 'Uniform-guide.pdf' },
            { key: 'shared-spacing', label: 'Field-guide.pdf' },
          ],
        });
    }, 300);
  }
  private updateShared(patch: Partial<JpTreeNode>): void {
    this.assets.update((nodes) =>
      nodes.map((node) =>
        node.key === 'shared' ? { ...node, ...patch } : node,
      ),
    );
  }
}
