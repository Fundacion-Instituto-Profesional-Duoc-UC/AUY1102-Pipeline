import BirthDate from './__mocks__/BirthDate';

describe('DateValueObject', () => {
  describe('validacion de la fecha', () => {
    it('deberia aceptar una fecha valida sin lanzar error', () => {
      expect(() => new BirthDate('1990-05-12')).not.toThrow();
    });

    it('deberia guardar la fecha valida en formato ISO', () => {
      const birthDate = new BirthDate('1990-05-12');

      expect(birthDate.value).toBe('1990-05-12T00:00:00.000Z');
    });

    it('deberia lanzar error cuando la fecha no existe', () => {
      expect(() => new BirthDate('no-es-una-fecha')).toThrow(
        'La fecha no-es-una-fecha no es valida'
      );
    });
  });
});
