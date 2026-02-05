import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-kpi-card',
  templateUrl: './kpi-card.component.html',
  styleUrls: ['./kpi-card.component.css'],
})
export class KpiCardComponent {
  @Input() title: string = '';
  @Input() value: number = 0;
  @Input() icon: string = 'analytics';
  @Input() color: 'blue' | 'green' | 'purple' | 'pink' = 'blue';
  @Input() isCurrency: boolean = false;
}
