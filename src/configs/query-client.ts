import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 1. ระยะเวลาที่ถือว่าข้อมูลยังสดใหม่ (5 นาที) ไม่ยิง API ซ้ำพร่ำเพรื่อเวลาสลับหน้า
      staleTime: 1000 * 60 * 5,

      // 2. เก็บข้อมูลไว้ใน Cache นาน 30 นาที ก่อนลบทิ้ง (เผื่อผู้ใช้กดย้อนกลับมาดูข้อมูลเดิม)
      gcTime: 1000 * 60 * 30,

      // 3. จำนวนครั้งที่ลองยิง API ใหม่เมื่อเกิด Error (เช่น เน็ตกระตุกในโรงงาน/หน้างาน)
      retry: 1,

      // 4. ปิดการยิง API ใหม่อัตโนมัติเวลาผู้ใช้สลับแท็บเบราว์เซอร์ไปมา (ช่วยประหยัดทรัพยากร)
      refetchOnWindowFocus: false,

      // 5. ยิง API ใหม่อัตโนมัติเมื่ออินเทอร์เน็ตกลับมาเชื่อมต่ออีกครั้ง (สำคัญสำหรับงานหน้างาน)
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 0,
    },
  },
});
