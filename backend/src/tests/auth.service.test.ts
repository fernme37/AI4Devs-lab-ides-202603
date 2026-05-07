import { AuthService } from '../services/auth.service';
import { AppError } from '../errors/AppError';

const mockFindByEmail = jest.fn();
const mockCreate = jest.fn();

jest.mock('../repositories/user.repository', () => ({
  UserRepository: jest.fn().mockImplementation(() => ({
    findByEmail: mockFindByEmail,
    create: mockCreate,
    findById: jest.fn(),
  })),
}));

describe('AuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('register throws when email is already taken', async () => {
    mockFindByEmail.mockResolvedValue({ id: BigInt(1), email: 'a@b.com' });
    const service = new AuthService();
    await expect(service.register({ email: 'a@b.com', password: 'password12' })).rejects.toThrow(AppError);
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('register creates user when email is free', async () => {
    mockFindByEmail.mockResolvedValue(null);
    mockCreate.mockResolvedValue({
      id: BigInt(5),
      email: 'new@example.com',
      name: null,
      passwordHash: 'hash',
    });
    const service = new AuthService();
    const out = await service.register({ email: 'new@example.com', password: 'password12' });
    expect(out.email).toBe('new@example.com');
    expect(mockCreate).toHaveBeenCalled();
  });
});
