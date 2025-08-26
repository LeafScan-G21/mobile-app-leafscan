import axios from "axios";
import { toast } from "react-hot-toast";
// eslint-disable-next-line import/no-unresolved
import { WEATHER_SERVICE_URL } from "@env";

const FORECAST_URL = WEATHER_SERVICE_URL;

export const getWeatherForecast = async (
  latitude: string | null,
  longitude: string | null,
  address: string | null
) => {
  try {
    const response = await axios.get(`${FORECAST_URL}/forecast`, {
      params: { latitude, longitude, address },
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching weather forecast:", error);
    toast.error("Failed to fetch weather forecast");
    throw error;
  }
};

export const getCurrentWeather = async (
  latitude: string,
  longitude: string
) => {
  try {
    const response = await axios.get(`${FORECAST_URL}/current`, {
      params: { latitude, longitude },
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching current weather:", error);
    toast.error("Failed to fetch current weather");
    throw error;
  }
};
