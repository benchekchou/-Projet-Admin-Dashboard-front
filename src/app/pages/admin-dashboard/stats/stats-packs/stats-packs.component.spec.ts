import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { StatsPacksComponent } from './stats-packs.component';

describe('StatsPacksComponent', () => {
  let component: StatsPacksComponent;
  let fixture: ComponentFixture<StatsPacksComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [StatsPacksComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(StatsPacksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
