import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  JpLink,
  JpBadge,
  type JpBadgeTone,
  JpCard,
  JpButton,
  JpEmptyState,
  JpDisclosure,
  JpHeading,
  JpSwitch,
  JpTable,
  JpTableCellDef,
  type JpTableColumn,
} from '@jp-design-system/ui';

@Component({
  selector: 'app-data-page',
  imports: [
    FormsModule,
    JpLink,
    JpCard,
    JpHeading,
    JpBadge,
    JpButton,
    JpEmptyState,
    JpDisclosure,
    JpTable,
    JpTableCellDef,
    JpSwitch,
  ],
  templateUrl: './data.page.html',
  styleUrl: './data.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataPage {
  showEmpty = false;
  availableOnly = false;

  readonly columns: JpTableColumn[] = [
    { key: 'name', header: 'Educator' },
    { key: 'status', header: 'Discovery Day' },
  ];

  readonly rows = [
    {
      name: 'Maya Chen',
      env: 'Active schedule',
      status: 'Scheduled',
      region: 'Planetarium educator',
    },
    {
      name: 'Samira Reed',
      env: 'Active schedule',
      status: 'Confirmed',
      region: 'River Lab educator',
    },
    {
      name: 'Nora Patel',
      env: 'Active schedule',
      status: 'Scheduled',
      region: 'Coordinator',
    },
    {
      name: 'Theo Price',
      env: 'Light Lab',
      status: 'On call',
      region: 'Planetarium educator',
    },
  ];

  get visibleRows() {
    return this.showEmpty
      ? []
      : this.rows.filter(
          (row) => !this.availableOnly || row.env === 'Active schedule',
        );
  }

  statusTone(status: string): JpBadgeTone {
    switch (status) {
      case 'Scheduled':
        return 'success';
      case 'Confirmed':
        return 'warning';
      case 'On call':
        return 'error';
      default:
        return 'neutral';
    }
  }
}
