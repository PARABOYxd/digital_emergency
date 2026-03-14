import { userRepository } from '../repositories/user.repo';
import { medicalProfileRepository } from '../repositories/medical.repo';
import { emergencyContactRepository } from '../repositories/contact.repo';

export class SosService {
  /**
   * Triggers an SOS alert: sends location to emergency contacts 
   * and potentially logs the event.
   */
  async triggerSos(userId: string, location: { latitude: number, longitude: number }) {
    const user = await userRepository.findById(userId);
    if (!user) throw new Error("User not found");

    const contacts = await emergencyContactRepository.findByUserId(userId);
    const profile = await medicalProfileRepository.findByUserId(userId);

    let message = '';
    if (user.isPremium) {
      message = `EMERGENCY! ${user.name} needs help. 
Live Location: https://www.google.com/maps?q=${location.latitude},${location.longitude}
Blood Group: ${user.bloodGroup || 'N/A'}
Medical Alert: ${profile?.allergies ? 'Allergies: ' + profile.allergies : 'No known allergies'}`;

      // Simulation of SMS/WhatsApp API
      console.log('\n--- 🔥 SOS ALERT TRIGGERED 🔥 ---');
      console.log(`User: ${user.name} (${user.phone})`);
      console.log(`Premium Status: ${user.isPremium}`);
      console.log(`Location: ${location.latitude}, ${location.longitude}`);
      console.log(`Contacts notified: ${contacts.length}`);
      console.log(`Message Content:\n${message}`);
      console.log('---------------------------------\n');
    } else {
      console.log(`[SOS CALL] Free user ${user.name} requested contacts for calling.`);
    }

    // In a real implementation:
    // await smsService.send(contacts.map(c => c.phone), message);

    return { 
      notifiedContactsCount: contacts.length,
      messageSent: message,
      primaryContact: contacts.length > 0 ? {
        name: contacts[0].name,
        phone: contacts[0].phone
      } : null
    };
  }
}

export const sosService = new SosService();
