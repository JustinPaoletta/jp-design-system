import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  JpBadge,
  JpBox,
  JpBreadcrumbs,
  JpChip,
  JpEmptyState,
  JpGrid,
  JpHeading,
  JpIcon,
  JpIconButton,
  JpInline,
  JpInlineAlert,
  JpPagination,
  JpSelect,
  JpSkeleton,
  JpStack,
  JpSurface,
  JpSwitch,
  JpTable,
  JpTableCellDef,
  JpTableRowDetail,
  type JpTableRowKey,
  JpTableToolbar,
  JpText,
  JpTextarea,
  Ui,
} from '@jp-design-system/ui';

@Component({
  selector: 'jp-ssr-basic',
  imports: [
    FormsModule,
    JpBadge,
    JpBox,
    JpBreadcrumbs,
    JpChip,
    JpEmptyState,
    JpGrid,
    JpHeading,
    JpIcon,
    JpIconButton,
    JpInline,
    JpInlineAlert,
    JpPagination,
    JpSelect,
    JpSkeleton,
    JpStack,
    JpSurface,
    JpSwitch,
    JpTable,
    JpTableCellDef,
    JpTableRowDetail,
    JpTableToolbar,
    JpText,
    JpTextarea,
    Ui,
  ],
  template: `
    <jp-surface>
      <jp-box padding="sm">
        <jp-stack>
          <jp-heading>Scorecard summary</jp-heading>
          <jp-text>Two pending lineups</jp-text>
        </jp-stack>
        <jp-grid>
          <jp-inline
            ><jp-badge>Qualified</jp-badge><jp-chip label="Home games"
          /></jp-inline>
          <jp-empty-state title="No box scores" />
        </jp-grid>
      </jp-box>
    </jp-surface>
    <jp-breadcrumbs
      [items]="[{ label: 'League', href: '#' }, { label: 'Scorecard' }]"
    />
    <jp-icon-button ariaLabel="Inspect match"
      ><jp-icon name="search"
    /></jp-icon-button>
    <jp-inline-alert title="Match delayed">Rain delay</jp-inline-alert>
    <jp-pagination label="Scores by page" [total]="24" [page]="2" />
    <jp-skeleton shape="circle" />
    <jp-textarea
      label="Match notes"
      hint="Enter a summary"
      [(ngModel)]="notes"
    />
    <jp-switch>Send match summary</jp-switch>
    <jp-select
      label="Match location"
      [options]="options"
      [(ngModel)]="location"
    />
    <jp-table-toolbar label="Score filters">
      <button type="button" jpTableActions>Export scorecard</button>
    </jp-table-toolbar>
    <jp-table
      id="ssr-projected-table"
      caption="Score details"
      rowKey="id"
      [columns]="[{ key: 'name', header: 'Player' }]"
      [rows]="[{ id: 'one', name: 'Clemente' }]"
      [expandedKeys]="expandedKeys()"
      (expandedKeysChange)="expandedKeys.set($event)"
    >
      <ng-template jpTableCell="name" let-row="row"
        ><span data-ssr-cell>{{ row.name }}</span></ng-template
      >
      <ng-template jpTableRowDetail let-row
        ><p data-ssr-detail>{{ row.name }} details</p></ng-template
      >
    </jp-table>
    <lib-ui />
  `,
})
export class Fixture {
  notes = 'Ready for the next match';
  location = 'home';
  readonly expandedKeys = signal<readonly JpTableRowKey[]>(['one']);
  readonly options = [
    { value: 'home', label: 'Home' },
    { value: 'away', label: 'Away' },
  ];
}
