import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { authInterceptorProviders } from './helpers/auth.interceptor';
import { authGuard } from './helpers/auth.guard';
import {ClipboardModule} from '@angular/cdk/clipboard';

import { AppComponent } from './app.component';
import { HeaderComponent } from './components/header/header.component';
import { HeaderItemComponent } from './components/header-item/header-item.component';
import { ButtonComponent } from './components/button/button.component';
import { ModelsComponent } from './pages/models/models.component';
import { RegisterComponent } from './pages/register/register.component';
import { LoginComponent } from './components/login/login.component';
import { ReportsComponent } from './pages/reports/reports.component';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { ViewComponent } from './pages/view/view.component';
import { HashLocationStrategy, LocationStrategy } from '@angular/common';
import { SpinnerComponent } from './components/spinner/spinner.component';
import { SelectpatientComponent } from './components/selectpatient/selectpatient.component';
import { FooterComponent } from './components/footer/footer.component';
import { AitpComponent } from './pages/aitp/aitp.component';
import { DropdownmenuComponent } from './components/dropdownmenu/dropdownmenu.component';
import { PatientInfoComponent } from './pages/patient-info/patient-info.component';
import { HomeComponent } from './pages/home/home.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { ForgotPasswordComponent } from './pages/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './pages/reset-password/reset-password.component';
import { BookCollectionComponent } from './pages/book-collection/book-collection.component';
import { OrdersComponent } from './components/orders/orders.component';
import { CollectionDoneComponent } from './components/collection-done/collection-done.component';
import { JourneyComponent } from './components/journey/journey.component';
import { RecordMarkComponent } from './components/record-mark/record-mark.component';
import { AitpExplainerComponent } from './components/aitp-explainer/aitp-explainer.component';
import { RxscoutComponent } from './pages/rxscout/rxscout.component';
import { RxGlobeComponent } from './components/rx-globe/rx-globe.component';
import { PatientInfoCardComponent } from './components/patient-info-card/patient-info-card.component';



const appRoutes: Routes = [
  {path: 'home', component: HomeComponent, canActivate: [authGuard]},
  {path: 'profile', component: ProfileComponent, canActivate: [authGuard]},
  {path: 'collection', component: BookCollectionComponent, canActivate: [authGuard]},
  {path: 'add-reports', redirectTo: 'home'},
  {path: 'notes', redirectTo: 'patient-info'},
  {path: 'models', component: ModelsComponent},
  {path: 'register', component: RegisterComponent},
  {path: 'forgot-password', component: ForgotPasswordComponent},
  {path: 'reset-password', component: ResetPasswordComponent},
  {path: '', component: LoginComponent},
  {path: 'reports', component: ReportsComponent, canActivate: [authGuard]},
  {path: 'view', component: ViewComponent},
  {path: 'aitp', component: AitpComponent},
  {path: 'rxscout', component: RxscoutComponent},
  {path: 'patient-info', component: PatientInfoComponent, canActivate: [authGuard]},
  {path: '**', redirectTo: ''},
]

@NgModule({ declarations: [
        AppComponent,
        HeaderComponent,
        HeaderItemComponent,
        ButtonComponent,
        ModelsComponent,
        RegisterComponent,
        LoginComponent,
        ReportsComponent,
        ViewComponent,
        SpinnerComponent,
        SelectpatientComponent,
        FooterComponent,
        AitpComponent,
        DropdownmenuComponent,
        HomeComponent,
        ProfileComponent,
        ForgotPasswordComponent,
        ResetPasswordComponent,
        BookCollectionComponent,
        OrdersComponent,
        CollectionDoneComponent,
        JourneyComponent,
        RecordMarkComponent,
        AitpExplainerComponent,
        PatientInfoCardComponent,
        PatientInfoComponent,
        RxscoutComponent,
        RxGlobeComponent
    ],
    bootstrap: [AppComponent], 
    imports: [BrowserModule, RouterModule.forRoot(appRoutes, { scrollPositionRestoration: 'enabled' }), FormsModule, PdfViewerModule, ClipboardModule],
    providers: [authInterceptorProviders, { provide: LocationStrategy, useClass: HashLocationStrategy }, provideHttpClient(withInterceptorsFromDi())] })
export class AppModule { }
