import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FirmaRubricaComponent } from './pages/firma-rubrica/firma-rubrica.component';
import { FirmaDigitalComponent } from './contents/firmas/firma-digital/firma-digital.component';

const routes: Routes = [
  { path: 'firma-rubrica', component: FirmaRubricaComponent },
  { path: 'firma-digital', component: FirmaDigitalComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
