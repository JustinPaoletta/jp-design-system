import { MUSEUM_ARTWORK } from '@jp-design-system/ui/primitives/science-museum.example';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  JpButton,
  JpCard,
  JpLink,
  JpMedia,
  JpPageHeader,
  JpSplitPane,
  JpTable,
  JpTableRowDetail,
  normalizeJpTablePreferences,
  parseJpTablePreferences,
  type JpSortableTableColumn,
  type JpTablePreferences,
  type JpTableRowKey,
} from '@jp-design-system/ui';

@Component({
  selector: 'app-advanced-layout-page',
  imports: [
    RouterLink,
    JpButton,
    JpCard,
    JpLink,
    JpMedia,
    JpPageHeader,
    JpSplitPane,
    JpTable,
    JpTableRowDetail,
  ],
  templateUrl: './advanced-layout.page.html',
  styleUrl: './advanced-layout.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdvancedLayoutPage {
  private readonly doc = inject(DOCUMENT);
  readonly columns: JpSortableTableColumn[] = [
    {
      key: 'name',
      header: 'Educator',
      width: 220,
      minWidth: 140,
      maxWidth: 480,
    },
    { key: 'owner', header: 'Manager', width: 190 },
    { key: 'region', header: 'Role', width: 240 },
    { key: 'status', header: 'Status', width: 190 },
  ];
  readonly rows = [
    ['Maya Chen', 'Planetarium educator', 'Scheduled'],
    ['Samira Reed', 'River Lab educator', 'Confirmed'],
    ['Nora Patel', 'Program coordinator', 'Scheduled'],
    ['Eli Torres', 'Light Lab educator', 'Confirmed'],
    ['Theo Price', 'Planetarium educator', 'On call'],
    ['Casey Rivera', 'Visitor services', 'Scheduled'],
    ['Jordan Lee', 'Visitor services', 'Scheduled'],
    ['Avery Kim', 'River Lab', 'Scheduled'],
    ['Riley Park', 'Planetarium', 'Scheduled'],
    ['Sofia Alvarez', 'Exhibit technician', 'Scheduled'],
    ['Robin James', 'Light Lab', 'Scheduled'],
    ['Iris Vega', 'Planetarium educator', 'On call'],
    ['Owen Bell', 'Planetarium educator', 'On call'],
    ['Kai Morgan', 'Planetarium educator', 'On call'],
    ['Leah Brooks', 'Planetarium educator', 'On call'],
  ].map(([name, region, status], index) => ({
    id: 'service-' + index,
    name,
    owner: 'Devon Brooks',
    region,
    status,
  }));
  readonly preferences = signal(
    normalizeJpTablePreferences(null, this.columns),
  );
  readonly expanded = signal<JpTableRowKey[]>([]);
  readonly selected = signal<JpTableRowKey[]>([]);
  readonly size = signal(35);
  readonly collapsed = signal(false);
  readonly artwork = MUSEUM_ARTWORK.planetarium;
  readonly mediaSource = signal<string>(this.artwork.src);
  readonly storageStatus = signal('Preferences are saved on this device.');
  readonly detailAction = signal('');
  constructor() {
    afterNextRender(() => {
      try {
        const storage = this.doc.defaultView?.localStorage;
        this.preferences.set(
          parseJpTablePreferences(
            storage?.getItem('jp-demo-table-v1') ?? null,
            this.columns,
          ),
        );
        const saved = storage?.getItem('jp-demo-split-v1');
        if (
          saved !== null &&
          saved !== undefined &&
          Number.isFinite(Number(saved))
        )
          this.size.set(Math.max(20, Math.min(70, Number(saved))));
      } catch {
        this.storageStatus.set(
          'Storage unavailable. Preferences apply for this session.',
        );
      }
    });
  }
  updatePreferences(patch: Partial<JpTablePreferences>): void {
    const next = normalizeJpTablePreferences(
      { ...this.preferences(), ...patch },
      this.columns,
    );
    this.preferences.set(next);
    try {
      this.doc.defaultView?.localStorage.setItem(
        'jp-demo-table-v1',
        JSON.stringify(next),
      );
    } catch {
      this.storageStatus.set(
        'Storage unavailable. Preferences apply for this session.',
      );
    }
  }
  resize(value: number): void {
    this.size.set(value);
    try {
      this.doc.defaultView?.localStorage.setItem(
        'jp-demo-split-v1',
        String(value),
      );
    } catch {
      this.storageStatus.set(
        'Storage unavailable. Preferences apply for this session.',
      );
    }
  }
  reset(): void {
    this.updatePreferences(normalizeJpTablePreferences(null, this.columns));
    this.resize(35);
    this.collapsed.set(false);
  }
}
