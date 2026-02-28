import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { StatsSlotsComponent } from './stats-slots.component';

describe('StatsSlotsComponent', () => {
  let component: StatsSlotsComponent;
  let fixture: ComponentFixture<StatsSlotsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [StatsSlotsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(StatsSlotsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
