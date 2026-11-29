import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { JpColorPicker, type JpColorPreset } from '@jp-design-system/ui';

@Component({
  selector: 'jp-ssr-color-picker',
  imports: [JpColorPicker, ReactiveFormsModule],
  template: `
    <form>
      <jp-color-picker
        label="Jersey color"
        name="jerseyColor"
        [presets]="presets"
        [formControl]="color"
      />
    </form>
    <!-- Keep the output outside native form reset in WebKit. -->
    <output>{{ color.value }}</output>
  `,
})
export class Fixture {
  readonly color = new FormControl<string | null>('#C69A54');
  readonly presets: readonly JpColorPreset[] = [
    { label: 'Infield gold', value: '#C69A54' },
    { label: 'Dugout blue', value: '#164BA0' },
  ];
}
