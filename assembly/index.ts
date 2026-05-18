
/**
 
 * @param length 
 */
export function applyGrayscale(length: i32): void {
  for (let i = 0; i < length; i += 4) {
  
    let r = load<u8>(i);
    let g = load<u8>(i + 1);
    let b = load<u8>(i + 2);

   
    let gray = <u8>((r * 299 + g * 587 + b * 114) / 1000);

    
    store<u8>(i, gray);     
    store<u8>(i + 1, gray); 
    store<u8>(i + 2, b);    
  }
}