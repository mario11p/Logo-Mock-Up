
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64String = (reader.result as string).split(',')[1];
      if (!base64String) {
        reject(new Error("Could not convert file to base64"));
      } else {
        resolve(base64String);
      }
    };
    reader.onerror = (error) => reject(error);
  });
};
