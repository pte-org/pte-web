import type { LonLat } from "@pte/ui";

/**
 * Where each province's dot goes on the dashboard map: its administrative centre, as [longitude, latitude],
 * keyed by the province code the location API returns (the 34 provinces in force since July 2025). A code
 * missing here is still counted in the province list, just not drawn.
 */
export const PROVINCE_COORDINATES: Readonly<Record<string, LonLat>> = {
  "1": [105.85, 21.03], // Ha Noi
  "4": [106.26, 22.67], // Cao Bang
  "8": [105.22, 21.82], // Tuyen Quang
  "11": [103.02, 21.39], // Dien Bien
  "12": [103.46, 22.4], // Lai Chau
  "14": [103.91, 21.33], // Son La
  "15": [104.87, 21.72], // Lao Cai (centre: Yen Bai)
  "19": [105.84, 21.59], // Thai Nguyen
  "20": [106.76, 21.85], // Lang Son
  "22": [107.08, 20.95], // Quang Ninh
  "24": [106.19, 21.27], // Bac Ninh (centre: Bac Giang)
  "25": [105.4, 21.32], // Phu Tho
  "31": [106.68, 20.86], // Hai Phong
  "33": [106.34, 20.45], // Hung Yen (centre: Thai Binh)
  "37": [105.97, 20.25], // Ninh Binh
  "38": [105.78, 19.81], // Thanh Hoa
  "40": [105.69, 18.68], // Nghe An
  "42": [105.9, 18.34], // Ha Tinh
  "44": [106.6, 17.47], // Quang Tri (centre: Dong Hoi)
  "46": [107.59, 16.46], // Hue
  "48": [108.21, 16.05], // Da Nang
  "51": [108.8, 15.12], // Quang Ngai
  "52": [109.22, 13.78], // Gia Lai (centre: Quy Nhon)
  "56": [109.19, 12.24], // Khanh Hoa
  "66": [108.04, 12.67], // Dak Lak
  "68": [108.44, 11.94], // Lam Dong
  "75": [106.82, 10.95], // Dong Nai
  "79": [106.7, 10.78], // Ho Chi Minh City
  "80": [106.41, 10.54], // Tay Ninh (centre: Tan An)
  "82": [106.36, 10.36], // Dong Thap (centre: My Tho)
  "86": [105.97, 10.25], // Vinh Long
  "91": [105.08, 10.01], // An Giang (centre: Rach Gia)
  "92": [105.78, 10.03], // Can Tho
  "96": [105.15, 9.18], // Ca Mau
};
