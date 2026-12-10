import type { Localized, Zone } from '../types'

/** The 64 districts. Dhaka city gets the lower delivery fee. */
export const DISTRICTS: { key: string; name: Localized }[] = [
  ['Dhaka', 'ঢাকা'], ['Gazipur', 'গাজীপুর'], ['Narayanganj', 'নারায়ণগঞ্জ'], ['Narsingdi', 'নরসিংদী'], ['Manikganj', 'মানিকগঞ্জ'],
  ['Munshiganj', 'মুন্সীগঞ্জ'], ['Tangail', 'টাঙ্গাইল'], ['Kishoreganj', 'কিশোরগঞ্জ'], ['Faridpur', 'ফরিদপুর'], ['Gopalganj', 'গোপালগঞ্জ'],
  ['Madaripur', 'মাদারীপুর'], ['Rajbari', 'রাজবাড়ী'], ['Shariatpur', 'শরীয়তপুর'], ['Chattogram', 'চট্টগ্রাম'], ['Cox’s Bazar', 'কক্সবাজার'],
  ['Cumilla', 'কুমিল্লা'], ['Feni', 'ফেনী'], ['Noakhali', 'নোয়াখালী'], ['Lakshmipur', 'লক্ষ্মীপুর'], ['Chandpur', 'চাঁদপুর'],
  ['Brahmanbaria', 'ব্রাহ্মণবাড়িয়া'], ['Rangamati', 'রাঙ্গামাটি'], ['Khagrachhari', 'খাগড়াছড়ি'], ['Bandarban', 'বান্দরবান'], ['Sylhet', 'সিলেট'],
  ['Moulvibazar', 'মৌলভীবাজার'], ['Habiganj', 'হবিগঞ্জ'], ['Sunamganj', 'সুনামগঞ্জ'], ['Rajshahi', 'রাজশাহী'], ['Natore', 'নাটোর'],
  ['Naogaon', 'নওগাঁ'], ['Chapai Nawabganj', 'চাঁপাইনবাবগঞ্জ'], ['Pabna', 'পাবনা'], ['Sirajganj', 'সিরাজগঞ্জ'], ['Bogura', 'বগুড়া'],
  ['Joypurhat', 'জয়পুরহাট'], ['Khulna', 'খুলনা'], ['Jashore', 'যশোর'], ['Satkhira', 'সাতক্ষীরা'], ['Bagerhat', 'বাগেরহাট'],
  ['Narail', 'নড়াইল'], ['Magura', 'মাগুরা'], ['Jhenaidah', 'ঝিনাইদহ'], ['Kushtia', 'কুষ্টিয়া'], ['Chuadanga', 'চুয়াডাঙ্গা'],
  ['Meherpur', 'মেহেরপুর'], ['Barishal', 'বরিশাল'], ['Bhola', 'ভোলা'], ['Patuakhali', 'পটুয়াখালী'], ['Pirojpur', 'পিরোজপুর'],
  ['Jhalokati', 'ঝালকাঠি'], ['Barguna', 'বরগুনা'], ['Rangpur', 'রংপুর'], ['Dinajpur', 'দিনাজপুর'], ['Thakurgaon', 'ঠাকুরগাঁও'],
  ['Panchagarh', 'পঞ্চগড়'], ['Nilphamari', 'নীলফামারী'], ['Lalmonirhat', 'লালমনিরহাট'], ['Kurigram', 'কুড়িগ্রাম'], ['Gaibandha', 'গাইবান্ধা'],
  ['Mymensingh', 'ময়মনসিংহ'], ['Jamalpur', 'জামালপুর'], ['Sherpur', 'শেরপুর'], ['Netrokona', 'নেত্রকোনা'],
].map(([en, bn]) => ({ key: en, name: { en, bn } }))

export function zoneOf(district: string): Zone {
  return district === 'Dhaka' ? 'dhaka' : 'outside'
}
