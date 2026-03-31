import { AppointmentCalendar } from './AppointmentCalendar';
import { DoctorFinder } from './DoctorFinder';
export const AppointmentsSection = () => {
  return <section className="container mx-auto px-4 py-8">
      <div className="grid md:grid-cols-2 gap-6 my-[100px]">
        <AppointmentCalendar />
        <DoctorFinder />
      </div>
    </section>;
};