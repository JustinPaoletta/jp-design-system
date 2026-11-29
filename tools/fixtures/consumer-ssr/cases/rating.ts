import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { JpRating, JpRatingDisplay } from '@jp-design-system/ui';

@Component({
  selector: 'jp-ssr-rating',
  imports: [ReactiveFormsModule, JpRating, JpRatingDisplay],
  template: `
    <form>
      <jp-rating
        label="Ballpark experience"
        hint="Select a score for your visit."
        name="ballpark"
        clearable
        [formControl]="ballpark"
      />
      <jp-rating
        dir="rtl"
        label="Batting practice"
        name="batting"
        [formControl]="practice"
      />
      <button type="button">Continue to the scorecard</button>
    </form>
    <jp-rating-display label="Fan rating" [value]="3.5" dir="rtl" />
  `,
})
export class Fixture {
  readonly ballpark = new FormControl<number | null>(3);
  readonly practice = new FormControl<number | null>(1);
}
