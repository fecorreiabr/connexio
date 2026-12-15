import { hash, sortObjectKeys } from '@/util/hash';

describe('hash', () => {
    it('is independent of object property insertion order, including nested objects', () => {
        const first = { z: 1, nested: { b: 2, a: 3 } };
        const second = { nested: { a: 3, b: 2 }, z: 1 };

        expect(hash(first)).toBe(hash(second));
    });

    it('changes when values or array ordering changes', () => {
        expect(hash({ value: 1 })).not.toBe(hash({ value: 2 }));
        expect(hash({ values: ['a', 'b'] })).not.toBe(hash({ values: ['b', 'a'] }));
    });

    it('serializes undefined object properties deterministically', () => {
        expect(hash({ value: undefined })).toBe(hash({ value: undefined }));
    });

    it('sorts object keys recursively without reordering arrays', () => {
        expect(sortObjectKeys({ z: 1, a: [{ z: 2, a: 3 }] })).toEqual({
            a: [{ a: 3, z: 2 }],
            z: 1,
        });
    });
});
