import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CouriersRoutingModule } from './couriers-routing-module';
import { FormsModule } from '@angular/forms';
import { CourierViewComponent } from './courier-view/courier-view.component';


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    FormsModule,
    CouriersRoutingModule,
    CourierViewComponent
  ]
})
export class CouriersModule { }
