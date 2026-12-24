import { Dimensions } from "react-native";
import * as colors from "./colors";
export const heightScreen = Dimensions.get('window').height;
export const widthScreen = Dimensions.get('window').width;
export const baseURL = 'https://qdfd3vamwuca2ou6a63flfzvqy0nvuds.lambda-url.ap-east-1.on.aws/'
export const RecipeURL = 'https://api.spoonacular.com';
export { colors };
export const regexEmail = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i;
// The same rules as the API.
export const regexPassword = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9\s])(?!.*\s).{8,128}$/;
export const PASSWORD_RULE = 'Use 8 to 128 characters, no spaces, with at least one uppercase letter, one lowercase letter, one number and one special character.';
export const regexMin = /^(?:[1-9]\d{0,2}|1[0-3]\d{2}|14[0-3]\d|1440)$/;