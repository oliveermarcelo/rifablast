import axios from 'axios';

const client = axios.create({
  baseURL: process.env.EVOLUTION_API_BASE,
  headers: { Authorization: `Bearer ${process.env.EVOLUTION_API_KEY}` }
});

export async function sendMessage(instanceId: string, payload: { number: string; message: string }) {
  const { data } = await client.post(`/instances/${instanceId}/messages`, payload);
  return data;
}
