/* Сборка для площадки: supabase-js вшита в бандл, с CDN ничего не грузится. */
import {createClient} from '@supabase/supabase-js';
export const supaLib=()=>Promise.resolve({createClient});
