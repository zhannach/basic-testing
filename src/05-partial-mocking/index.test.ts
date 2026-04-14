import * as partiallyMockedModule from './index';

jest.mock('./index', () => {
  const originalModule =
    jest.requireActual<typeof import('./index')>('./index');

  return {
    ...originalModule,
    mockOne: jest.fn(),
    mockTwo: jest.fn(),
    mockThree: jest.fn(),
  };
});

describe('partial mocking', () => {
  let logSpy: jest.SpyInstance;

  beforeEach(() => {
    logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    logSpy.mockClear();
    logSpy.mockRestore();
  });

  afterAll(() => {
    jest.unmock('./index');
  });

  test('mockOne, mockTwo, mockThree should not log into console', () => {
    partiallyMockedModule.mockOne();
    partiallyMockedModule.mockTwo();
    partiallyMockedModule.mockThree();

    expect(logSpy).not.toHaveBeenCalled();
  });

  test('unmockedFunction should log into console', () => {
    const { unmockedFunction } =
      jest.requireActual<typeof import('./index')>('./index');

    unmockedFunction();

    expect(logSpy).toHaveBeenCalledWith('I am not mocked');
  });
});
