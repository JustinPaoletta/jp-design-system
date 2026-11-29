import { Component } from '@angular/core';
import { ConsumerContracts } from '../consumer-contracts';

@Component({
  selector: 'jp-ssr-existing',
  imports: [ConsumerContracts],
  template: '<consumer-contracts />',
})
export class Fixture {}
