import {
  APP_ID,
  Component,
  EnvironmentInjector,
  PLATFORM_ID,
  createComponent,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { injectGeneratedId } from './generated-id';

@Component({ selector: 'jp-test-generated-id', template: '' })
class IdHost {
  readonly id = injectGeneratedId('jp-field');
}

function allocateId(rendered?: string) {
  const host = document.createElement('jp-test-generated-id');
  if (rendered) host.setAttribute('data-jp-ssr-id', rendered);
  const component = createComponent(IdHost, {
    environmentInjector: TestBed.inject(EnvironmentInjector),
    hostElement: host,
  });
  const result = {
    id: component.instance.id,
    marker: host.getAttribute('data-jp-ssr-id'),
  };
  component.destroy();
  return result;
}

describe('injectGeneratedId', () => {
  it('writes distinct server IDs to their respective hosts', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: APP_ID, useValue: 'fixture' },
        { provide: PLATFORM_ID, useValue: 'server' },
      ],
    });

    expect(allocateId()).toEqual({
      id: 'jp-field-fixture-s-1',
      marker: 'jp-field-fixture-s-1',
    });
    expect(allocateId()).toEqual({
      id: 'jp-field-fixture-s-2',
      marker: 'jp-field-fixture-s-2',
    });
  });

  it('reuses the ID on the claimed host independently of client allocation order', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: APP_ID, useValue: 'fixture' },
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });

    expect(allocateId().id).toBe('jp-field-fixture-c-1');
    expect(allocateId('jp-field-fixture-s-2').id).toBe('jp-field-fixture-s-2');
    expect(allocateId('jp-field-fixture-s-1').id).toBe('jp-field-fixture-s-1');
    expect(allocateId('jp-field-other-s-1').id).toBe('jp-field-fixture-c-2');
  });
});
