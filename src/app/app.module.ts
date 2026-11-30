import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { PdfViewerComponent } from './contents/pdf-viewer/pdf-viewer.component';
import { FirmaTokenComponent } from './contents/firmas/firma-token/firma-token.component';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { FirmaRubricaComponent } from './pages/firma-rubrica/firma-rubrica.component';
import { HttpClientModule } from '@angular/common/http';
import { FirmaDigitalComponent } from './contents/firmas/firma-digital/firma-digital.component';
import { FieldStatusPipe } from './shared/pipes/validators/field-status.pipe';
import { FieldErrorPipe } from './shared/pipes/validators/field-error.pipe';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
@NgModule({
  declarations: [
    AppComponent,
    PdfViewerComponent,
    FirmaTokenComponent,
    FirmaRubricaComponent,
    FirmaDigitalComponent,
    FieldStatusPipe,
    FieldErrorPipe,
  ],
  imports: [
    ReactiveFormsModule,
    BrowserModule,
    AppRoutingModule,
    DragDropModule,
    HttpClientModule,
    FormsModule,
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
