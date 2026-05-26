import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { PatientHubComponent } from './app/patient-hub/patient-hub.component';

bootstrapApplication(PatientHubComponent, appConfig).catch((err) =>
  console.error(err),
);
