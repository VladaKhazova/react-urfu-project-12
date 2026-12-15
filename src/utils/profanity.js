import filter from 'leo-profanity';
import { flatWords } from 'russian-bad-words';

filter.loadDictionary('en');
filter.add(flatWords);

const cleanText = (text) => filter.clean(text);

export default cleanText;