import { ChangeDetectionStrategy, Component, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DialogModule } from 'primeng/dialog';
import { SidebarModule } from 'primeng/sidebar';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { ProgressBarModule } from 'primeng/progressbar';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { ConfirmationService, MessageService } from 'primeng/api';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

interface QuickAction {
  label: string;
  icon: string;
  variant: 'primary' | 'secondary' | 'danger';
  shortcut?: string;
  disabled?: boolean;
  disabledReason?: string;
}

type PatientHubRoute = 'dashboard' | 'labs' | 'notes' | 'billing';

@Component({
  selector: 'app-patient-hub',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    TooltipModule,
    SidebarModule,
    DialogModule,
    ToastModule,
    MessageModule,
    CardModule,
    TableModule,
    ProgressBarModule,
    InputTextModule,
    InputTextareaModule,
    ReactiveFormsModule,
    AvatarModule,
    TagModule,
  ],
  templateUrl: './patient-hub.component.html',
  styleUrl: './patient-hub.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [MessageService, ConfirmationService],
})
export class PatientHubComponent {
  private readonly messageService = inject(MessageService);
  private readonly fb = inject(FormBuilder);

  readonly navItems: PatientHubRoute[] = ['dashboard', 'labs', 'notes', 'billing'];
  activeNav: PatientHubRoute = 'dashboard';
  showCommandBar = false;
  showDrawer = false;
  showCriticalAlert = false;
  showKeyboardHints = false;
  showStaleData = false;
  lastSaved = '10:45 AM';
  isOrderingLabs = false;

  readonly chiefComplaint = this.fb.control('', { validators: [Validators.required] });
  readonly bp = this.fb.control('', {
    validators: [this.validateBloodPressure.bind(this)],
  });
  readonly prescriptionDose = this.fb.control('', {
    validators: [this.validateDose.bind(this)],
  });
  readonly quickActions: QuickAction[] = [
    { label: 'Add Note', icon: 'pi pi-plus', variant: 'primary' },
    { label: 'Order Labs', icon: 'pi pi-clipboard', variant: 'secondary', shortcut: 'Alt+L' },
    { label: 'Prescribe', icon: 'pi pi-pencil', variant: 'secondary', shortcut: 'Alt+P' },
    { label: 'Print Label', icon: 'pi pi-print', variant: 'secondary' },
    { label: 'eForms', icon: 'pi pi-file-edit', variant: 'secondary' },
    { label: 'Billing', icon: 'pi pi-dollar', variant: 'secondary' },
    {
      label: 'Override Warning',
      icon: 'pi pi-exclamation-triangle',
      variant: 'danger',
      disabled: true,
      disabledReason: 'Override requires pharmacist sign-off.',
    },
  ];

  readonly medications = [
    { name: 'Metformin', dose: '500 mg', frequency: 'Twice daily' },
    { name: 'Lisinopril', dose: '10 mg', frequency: 'Once daily' },
    { name: 'Atorvastatin', dose: '20 mg', frequency: 'Once daily' },
  ];

  readonly labs = [
    { name: 'HbA1c', value: '8.2 %', trend: 'up', severity: 'high' },
    { name: 'Glucose (fasting)', value: '142 mg/dL', trend: 'flat', severity: 'medium' },
    { name: 'LDL Cholesterol', value: '98 mg/dL', trend: 'ok', severity: 'good' },
    { name: 'eGFR', value: '85 mL/min', trend: 'flat', severity: 'medium' },
  ];

  readonly problems = [
    { title: 'Type 2 Diabetes Mellitus', meta: 'Onset: Jan 2020 - Uncontrolled' },
    { title: 'Hypertension', meta: 'Onset: Mar 2018 - Controlled' },
    { title: 'Hyperlipidemia', meta: 'Onset: Jun 2019 - Controlled' },
  ];

  readonly allergies = [
    { name: 'Penicillin', severity: 'critical', details: 'Anaphylaxis' },
    { name: 'Sulfa drugs', severity: 'warning', details: 'Rash' },
  ];

  @HostListener('window:keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Alt') this.showKeyboardHints = true;
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.showCommandBar = true;
    }
    if (event.altKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      this.saveDraft();
    }
    if (event.altKey && event.key.toLowerCase() === 'p') {
      event.preventDefault();
      this.toggleDrawer();
    }
  }

  @HostListener('window:keyup', ['$event'])
  handleKeyUp(event: KeyboardEvent) {
    if (event.key === 'Alt') this.showKeyboardHints = false;
  }

  toggleDrawer() {
    this.showDrawer = !this.showDrawer;
  }

  openCriticalAlert() {
    this.showCriticalAlert = true;
  }

  dismissCriticalAlert() {
    this.showCriticalAlert = false;
  }

  startLabOrder() {
    this.isOrderingLabs = true;
    setTimeout(() => {
      this.isOrderingLabs = false;
      this.messageService.add({
        severity: 'success',
        summary: 'Lab ordered',
        detail: 'Lab order submitted successfully.',
      });
    }, 1500);
  }

  saveDraft() {
    this.lastSaved = new Date().toLocaleTimeString(undefined, {
      hour: 'numeric',
      minute: '2-digit',
    });
    this.messageService.add({ severity: 'success', summary: 'Saved', detail: 'Changes saved.' });
  }

  markStaleData() {
    this.showStaleData = true;
  }

  refreshData() {
    this.showStaleData = false;
    this.messageService.add({
      severity: 'info',
      summary: 'Refreshed',
      detail: 'Latest patient data loaded.',
    });
  }

  setActiveNav(nav: PatientHubRoute) {
    this.activeNav = nav;
  }

  onSearchOpen() {
    this.showCommandBar = true;
  }

  onHideCommandBar() {
    this.showCommandBar = false;
  }

  onOverrideWarning() {
    this.dismissCriticalAlert();
    this.messageService.add({ severity: 'warn', summary: 'Override logged' });
  }

  onQuickAction(action: QuickAction) {
    switch (action.label) {
      case 'Order Labs':
        this.startLabOrder();
        break;
      case 'Prescribe':
        this.toggleDrawer();
        break;
      case 'Override Warning':
        this.openCriticalAlert();
        break;
      default:
        break;
    }
  }

  private validateBloodPressure(control: { value: string }) {
    if (!control.value) return { required: true };
    const match = /^(\d{2,3})\/(\d{2,3})$/.exec(control.value);
    if (!match) return { format: true };
    const [systolic, diastolic] = match.slice(1).map(Number);
    if (systolic < 70 || systolic > 250 || diastolic < 40 || diastolic > 150) return { range: true };
    return null;
  }

  private validateDose(control: { value: string }) {
    const value = Number(control.value);
    if (Number.isNaN(value)) return { numeric: true };
    if (value <= 0 || value > 2000) return { range: true };
    return null;
  }
}

