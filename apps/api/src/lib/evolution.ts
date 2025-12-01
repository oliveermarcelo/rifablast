import axios from 'axios';

const client = axios.create({
  baseURL: process.env.EVOLUTION_API_BASE,
  headers: { Authorization: `Bearer ${process.env.EVOLUTION_API_KEY}` }
});

export async function getInstanceStatus(instanceId: string) {
  const { data } = await client.get(`/instances/${instanceId}/status`);
  return data;
}

export async function getQrCode(instanceId: string) {
  const { data } = await client.get(`/instances/${instanceId}/qrcode`);
  return data;
}

export async function sendMessage(instanceId: string, payload: { number: string; message: string }) {
  const { data } = await client.post(`/instances/${instanceId}/messages`, payload);
  return data;
}
