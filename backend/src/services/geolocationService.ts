/**
 * Geolocation Service
 * Handle geolocation calculations and geofencing validation
 */

interface Coordinates {
  latitude: number;
  longitude: number;
}

interface GeofenceResult {
  isWithinRadius: boolean;
  distance: number;
  distanceFormatted: string;
}

interface LocationValidationResult {
  success: boolean;
  message: string;
  distance?: number;
  distanceFormatted?: string;
}

// ISKCON Bhopal Temple Location
const TEMPLE_LOCATION: Coordinates = {
  latitude: 23.2599,
  longitude: 77.4126,
};

// Geofencing radius in meters
const GEOFENCE_RADIUS_METERS = 150;

/**
 * @desc    Calculate distance between two coordinates using Haversine formula
 * @param   coord1 - First coordinate
 * @param   coord2 - Second coordinate
 * @returns Distance in meters
 */
export const calculateDistance = (
  coord1: Coordinates,
  coord2: Coordinates
): number => {
  const R = 6371000; // Earth's radius in meters

  const lat1Rad = toRadians(coord1.latitude);
  const lat2Rad = toRadians(coord2.latitude);
  const deltaLat = toRadians(coord2.latitude - coord1.latitude);
  const deltaLon = toRadians(coord2.longitude - coord1.longitude);

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1Rad) *
      Math.cos(lat2Rad) *
      Math.sin(deltaLon / 2) *
      Math.sin(deltaLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  const distance = R * c; // Distance in meters

  return Math.round(distance); // Round to nearest meter
};

/**
 * @desc    Convert degrees to radians
 * @param   degrees - Degrees value
 * @returns Radians value
 */
const toRadians = (degrees: number): number => {
  return degrees * (Math.PI / 180);
};

/**
 * @desc    Format distance for display
 * @param   distanceInMeters - Distance in meters
 * @returns Formatted string (e.g., "50 meters", "2.5 km")
 */
export const formatDistance = (distanceInMeters: number): string => {
  if (distanceInMeters < 1000) {
    return `${distanceInMeters} meters`;
  } else {
    const km = (distanceInMeters / 1000).toFixed(2);
    return `${km} km`;
  }
};

/**
 * @desc    Check if coordinates are within geofence radius
 * @param   userCoordinates - User's current coordinates
 * @param   centerCoordinates - Center point coordinates (default: temple)
 * @param   radiusMeters - Radius in meters (default: 150m)
 * @returns GeofenceResult
 */
export const isWithinGeofence = (
  userCoordinates: Coordinates,
  centerCoordinates: Coordinates = TEMPLE_LOCATION,
  radiusMeters: number = GEOFENCE_RADIUS_METERS
): GeofenceResult => {
  const distance = calculateDistance(userCoordinates, centerCoordinates);

  return {
    isWithinRadius: distance <= radiusMeters,
    distance: distance,
    distanceFormatted: formatDistance(distance),
  };
};

/**
 * @desc    Validate if user is at temple location (for coupon generation)
 * @param   latitude - User's latitude
 * @param   longitude - User's longitude
 * @returns LocationValidationResult
 */
export const validateTempleLocation = (
  latitude: number,
  longitude: number
): LocationValidationResult => {
  try {
    // Validate input
    if (!isValidLatitude(latitude)) {
      return {
        success: false,
        message: 'Invalid latitude. Must be between -90 and 90.',
      };
    }

    if (!isValidLongitude(longitude)) {
      return {
        success: false,
        message: 'Invalid longitude. Must be between -180 and 180.',
      };
    }

    const userCoordinates: Coordinates = { latitude, longitude };
    const result = isWithinGeofence(userCoordinates);

    if (result.isWithinRadius) {
      return {
        success: true,
        message: 'You are at the temple. Coupon generation allowed.',
        distance: result.distance,
        distanceFormatted: result.distanceFormatted,
      };
    } else {
      return {
        success: false,
        message: `You must be at the temple to generate a coupon. You are ${result.distanceFormatted} away.`,
        distance: result.distance,
        distanceFormatted: result.distanceFormatted,
      };
    }
  } catch (error: any) {
    return {
      success: false,
      message: 'Error validating location.',
    };
  }
};

/**
 * @desc    Check if latitude is valid
 * @param   latitude - Latitude value
 * @returns boolean
 */
export const isValidLatitude = (latitude: number): boolean => {
  return typeof latitude === 'number' && latitude >= -90 && latitude <= 90;
};

/**
 * @desc    Check if longitude is valid
 * @param   longitude - Longitude value
 * @returns boolean
 */
export const isValidLongitude = (longitude: number): boolean => {
  return typeof longitude === 'number' && longitude >= -180 && longitude <= 180;
};

/**
 * @desc    Validate coordinates
 * @param   latitude - Latitude value
 * @param   longitude - Longitude value
 * @returns boolean
 */
export const isValidCoordinates = (
  latitude: number,
  longitude: number
): boolean => {
  return isValidLatitude(latitude) && isValidLongitude(longitude);
};

/**
 * @desc    Get temple location
 * @returns Temple coordinates
 */
export const getTempleLocation = (): Coordinates => {
  return TEMPLE_LOCATION;
};

/**
 * @desc    Get geofence radius
 * @returns Radius in meters
 */
export const getGeofenceRadius = (): number => {
  return GEOFENCE_RADIUS_METERS;
};

/**
 * @desc    Calculate bearing between two coordinates
 * @param   from - Starting coordinates
 * @param   to - Destination coordinates
 * @returns Bearing in degrees (0-360)
 */
export const calculateBearing = (
  from: Coordinates,
  to: Coordinates
): number => {
  const lat1Rad = toRadians(from.latitude);
  const lat2Rad = toRadians(to.latitude);
  const deltaLon = toRadians(to.longitude - from.longitude);

  const y = Math.sin(deltaLon) * Math.cos(lat2Rad);
  const x =
    Math.cos(lat1Rad) * Math.sin(lat2Rad) -
    Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(deltaLon);

  const bearingRad = Math.atan2(y, x);
  const bearingDeg = (bearingRad * 180) / Math.PI;

  return (bearingDeg + 360) % 360; // Normalize to 0-360
};

/**
 * @desc    Get compass direction from bearing
 * @param   bearing - Bearing in degrees
 * @returns Compass direction (N, NE, E, SE, S, SW, W, NW)
 */
export const getCompassDirection = (bearing: number): string => {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(bearing / 45) % 8;
  return directions[index];
};

/**
 * @desc    Get direction to temple from user location
 * @param   userCoordinates - User's coordinates
 * @returns Direction string with bearing and compass
 */
export const getDirectionToTemple = (
  userCoordinates: Coordinates
): string => {
  const bearing = calculateBearing(userCoordinates, TEMPLE_LOCATION);
  const direction = getCompassDirection(bearing);
  const distance = calculateDistance(userCoordinates, TEMPLE_LOCATION);
  const distanceFormatted = formatDistance(distance);

  return `Temple is ${distanceFormatted} ${direction} (${Math.round(bearing)}°) from your location.`;
};

/**
 * @desc    Calculate ETA (Estimated Time of Arrival)
 * @param   distanceInMeters - Distance in meters
 * @param   speedKmPerHour - Average speed in km/h (default: 40 km/h)
 * @returns ETA in minutes
 */
export const calculateETA = (
  distanceInMeters: number,
  speedKmPerHour: number = 40
): number => {
  const distanceInKm = distanceInMeters / 1000;
  const timeInHours = distanceInKm / speedKmPerHour;
  const timeInMinutes = Math.round(timeInHours * 60);
  return timeInMinutes;
};

/**
 * @desc    Format ETA for display
 * @param   minutes - ETA in minutes
 * @returns Formatted string (e.g., "5 mins", "1 hour 30 mins")
 */
export const formatETA = (minutes: number): string => {
  if (minutes < 1) {
    return 'Less than a minute';
  } else if (minutes < 60) {
    return `${minutes} mins`;
  } else {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (remainingMinutes === 0) {
      return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
    } else {
      return `${hours} ${hours === 1 ? 'hour' : 'hours'} ${remainingMinutes} mins`;
    }
  }
};

/**
 * @desc    Get Google Maps direction URL
 * @param   userCoordinates - User's coordinates
 * @param   destinationCoordinates - Destination coordinates (default: temple)
 * @returns Google Maps URL
 */
export const getGoogleMapsDirectionURL = (
  userCoordinates: Coordinates,
  destinationCoordinates: Coordinates = TEMPLE_LOCATION
): string => {
  return `https://www.google.com/maps/dir/?api=1&origin=${userCoordinates.latitude},${userCoordinates.longitude}&destination=${destinationCoordinates.latitude},${destinationCoordinates.longitude}&travelmode=driving`;
};

/**
 * @desc    Get temple details with location info
 * @returns Temple information object
 */
export const getTempleDetails = () => {
  return {
    name: 'ISKCON Bhopal',
    fullName: 'International Society for Krishna Consciousness - Bhopal',
    address: {
      line1: 'Hare Krishna Land, Gram Chuna Bhatti',
      line2: 'Kolar Road',
      city: 'Bhopal',
      state: 'Madhya Pradesh',
      pincode: '462042',
      country: 'India',
    },
    coordinates: TEMPLE_LOCATION,
    googleMapsUrl: `https://www.google.com/maps?q=${TEMPLE_LOCATION.latitude},${TEMPLE_LOCATION.longitude}`,
    phone: '+91 755-4274411',
    email: 'info@iskonbhopal.com',
    website: 'https://iskonbhopal.com',
    geofenceRadius: GEOFENCE_RADIUS_METERS,
  };
};

/**
 * @desc    Check if coordinates are approximately equal (within tolerance)
 * @param   coord1 - First coordinates
 * @param   coord2 - Second coordinates
 * @param   toleranceMeters - Tolerance in meters (default: 10m)
 * @returns boolean
 */
export const areCoordinatesEqual = (
  coord1: Coordinates,
  coord2: Coordinates,
  toleranceMeters: number = 10
): boolean => {
  const distance = calculateDistance(coord1, coord2);
  return distance <= toleranceMeters;
};

/**
 * @desc    Parse coordinates from string
 * @param   coordString - String like "23.2599,77.4126"
 * @returns Coordinates object or null
 */
export const parseCoordinates = (coordString: string): Coordinates | null => {
  try {
    const parts = coordString.split(',').map(s => parseFloat(s.trim()));
    if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
      const coordinates = { latitude: parts[0], longitude: parts[1] };
      if (isValidCoordinates(coordinates.latitude, coordinates.longitude)) {
        return coordinates;
      }
    }
    return null;
  } catch (error) {
    return null;
  }
};

export default {
  calculateDistance,
  formatDistance,
  isWithinGeofence,
  validateTempleLocation,
  isValidLatitude,
  isValidLongitude,
  isValidCoordinates,
  getTempleLocation,
  getGeofenceRadius,
  calculateBearing,
  getCompassDirection,
  getDirectionToTemple,
  calculateETA,
  formatETA,
  getGoogleMapsDirectionURL,
  getTempleDetails,
  areCoordinatesEqual,
  parseCoordinates,
};

/**
 * USAGE EXAMPLES:
 * 
 * 1. Validate temple location (for coupon generation):
 *    import { validateTempleLocation } from '../services/geolocationService';
 *    
 *    const result = validateTempleLocation(23.2599, 77.4126);
 *    
 *    if (result.success) {
 *      // Allow coupon generation
 *      console.log(result.message); // "You are at the temple..."
 *    } else {
 *      // Reject with distance
 *      console.log(result.message); // "You are 250 meters away..."
 *    }
 * 
 * 2. Check if user is within geofence:
 *    import { isWithinGeofence } from '../services/geolocationService';
 *    
 *    const userLocation = { latitude: 23.2605, longitude: 77.4130 };
 *    const result = isWithinGeofence(userLocation);
 *    
 *    console.log(result.isWithinRadius); // true/false
 *    console.log(result.distance); // 75 (meters)
 *    console.log(result.distanceFormatted); // "75 meters"
 * 
 * 3. Calculate distance between two points:
 *    import { calculateDistance, formatDistance } from '../services/geolocationService';
 *    
 *    const from = { latitude: 23.2599, longitude: 77.4126 };
 *    const to = { latitude: 23.2700, longitude: 77.4200 };
 *    
 *    const distance = calculateDistance(from, to);
 *    console.log(distance); // 1234 (meters)
 *    console.log(formatDistance(distance)); // "1.23 km"
 * 
 * 4. Get direction to temple:
 *    import { getDirectionToTemple } from '../services/geolocationService';
 *    
 *    const userLocation = { latitude: 23.2700, longitude: 77.4200 };
 *    const direction = getDirectionToTemple(userLocation);
 *    
 *    console.log(direction);
 *    // "Temple is 1.23 km SW (225°) from your location."
 * 
 * 5. Get Google Maps direction URL:
 *    import { getGoogleMapsDirectionURL } from '../services/geolocationService';
 *    
 *    const userLocation = { latitude: 23.2700, longitude: 77.4200 };
 *    const mapsUrl = getGoogleMapsDirectionURL(userLocation);
 *    
 *    console.log(mapsUrl);
 *    // https://www.google.com/maps/dir/?api=1&origin=23.27,77.42&destination=23.2599,77.4126&travelmode=driving
 * 
 * 6. Calculate ETA:
 *    import { calculateETA, formatETA } from '../services/geolocationService';
 *    
 *    const distance = 5000; // 5 km
 *    const eta = calculateETA(distance, 40); // 40 km/h average speed
 *    
 *    console.log(eta); // 8 (minutes)
 *    console.log(formatETA(eta)); // "8 mins"
 * 
 * 7. In coupon controller:
 *    import { validateTempleLocation } from '../services/geolocationService';
 *    
 *    export const generateCoupon = async (req, res, next) => {
 *      const { latitude, longitude } = req.body;
 *      
 *      // Validate location
 *      const locationCheck = validateTempleLocation(latitude, longitude);
 *      
 *      if (!locationCheck.success) {
 *        throw new AppError(locationCheck.message, 403);
 *      }
 *      
 *      // Generate coupon
 *      const coupon = await Coupon.create({ ... });
 *      
 *      res.json({ success: true, data: coupon });
 *    };
 * 
 * 8. Get temple details:
 *    import { getTempleDetails } from '../services/geolocationService';
 *    
 *    const temple = getTempleDetails();
 *    console.log(temple.name); // "ISKCON Bhopal"
 *    console.log(temple.coordinates); // { latitude: 23.2599, longitude: 77.4126 }
 *    console.log(temple.googleMapsUrl); // "https://www.google.com/maps?q=23.2599,77.4126"
 * 
 * 
 * TEMPLE LOCATION:
 * 
 * ISKCON Bhopal:
 * - Latitude: 23.2599
 * - Longitude: 77.4126
 * - Geofence Radius: 150 meters
 * 
 * Address:
 * Hare Krishna Land, Gram Chuna Bhatti
 * Kolar Road, Bhopal - 462042
 * Madhya Pradesh, India
 * 
 * 
 * GEOFENCING LOGIC:
 * 
 * For Coupon Generation:
 * - User must be within 150 meters of temple
 * - Uses Haversine formula for accuracy
 * - Accounts for Earth's curvature
 * 
 * Distance Calculation:
 * - Haversine formula (most accurate for short distances)
 * - Earth radius: 6,371,000 meters
 * - Result rounded to nearest meter
 * 
 * 
 * VALIDATION:
 * 
 * Latitude: -90 to +90
 * Longitude: -180 to +180
 * 
 * Invalid coordinates are rejected with error message.
 * 
 * 
 * DISTANCE FORMATTING:
 * 
 * < 1000 meters: "150 meters"
 * >= 1000 meters: "1.23 km"
 * 
 * 
 * COMPASS DIRECTIONS:
 * 
 * N  (North):     0° / 360°
 * NE (Northeast): 45°
 * E  (East):      90°
 * SE (Southeast): 135°
 * S  (South):     180°
 * SW (Southwest): 225°
 * W  (West):      270°
 * NW (Northwest): 315°
 * 
 * 
 * ETA CALCULATION:
 * 
 * Default speed: 40 km/h (average city driving)
 * Formula: (distance in km / speed) * 60 minutes
 * 
 * Examples:
 * - 5 km at 40 km/h = 8 minutes
 * - 20 km at 40 km/h = 30 minutes
 * - 50 km at 40 km/h = 1 hour 15 minutes
 * 
 * 
 * GOOGLE MAPS INTEGRATION:
 * 
 * Direction URL format:
 * https://www.google.com/maps/dir/?api=1&origin=LAT,LON&destination=LAT,LON&travelmode=driving
 * 
 * Opens Google Maps app with:
 * - Starting point: User's location
 * - Destination: Temple location
 * - Travel mode: Driving
 * 
 * 
 * ERROR HANDLING:
 * 
 * All functions handle invalid inputs gracefully:
 * - Invalid coordinates return error messages
 * - Missing data returns sensible defaults
 * - No exceptions thrown (returns result objects)
 * 
 * 
 * TESTING:
 * 
 * Test with known locations:
 * 
 * 1. At temple (should allow):
 *    validateTempleLocation(23.2599, 77.4126)
 * 
 * 2. Just outside (should reject):
 *    validateTempleLocation(23.2610, 77.4140)
 * 
 * 3. Far away (should reject):
 *    validateTempleLocation(23.2700, 77.4200)
 * 
 * 
 * ACCURACY NOTES:
 * 
 * - Haversine formula accurate to within 0.5%
 * - GPS accuracy typically ±5-10 meters
 * - 150m geofence provides buffer for GPS errors
 * - Works globally (not India-specific)
 * 
 * 
 * PERFORMANCE:
 * 
 * - Distance calculation: O(1) - very fast
 * - No external API calls
 * - No database queries
 * - Can handle thousands of calculations per second
 */