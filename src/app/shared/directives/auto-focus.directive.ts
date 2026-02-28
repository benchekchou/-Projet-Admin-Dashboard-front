import { Directive, ElementRef, AfterViewInit, Input } from '@angular/core';

@Directive({
  selector: '[appAutoFocus]',
  standalone: true
})
export class AutoFocusDirective implements AfterViewInit {
  @Input() appAutoFocus: boolean = true;
  @Input() delay: number = 0;

  constructor(private elementRef: ElementRef) {}

  ngAfterViewInit(): void {
    if (this.appAutoFocus) {
      setTimeout(() => {
        const element = this.elementRef.nativeElement;
        if (element && element.focus) {
          element.focus();
        }
      }, this.delay);
    }
  }
}
