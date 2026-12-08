
package com.sportsarena.service;

import com.sportsarena.entity.BookingStatus;
import com.sportsarena.repository.ArenaRepository;
import com.sportsarena.repository.BookingRepository;
import com.sportsarena.repository.UserRepository;

import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class AdminService {

    private final BookingRepository bookingRepository;
    private final ArenaRepository arenaRepository;
    private final UserRepository userRepository;

    public AdminService(
            BookingRepository bookingRepository,
            ArenaRepository arenaRepository,
            UserRepository userRepository) {

        this.bookingRepository = bookingRepository;
        this.arenaRepository = arenaRepository;
        this.userRepository = userRepository;
    }

    public Map<String, Object> getStats() {

        Map<String, Object> stats = new LinkedHashMap<>();

        stats.put("totalUsers", userRepository.count());
        stats.put("totalArenas", arenaRepository.findByActiveTrue().size());
        stats.put("totalBookings", bookingRepository.count());

        stats.put("confirmedBookings",
                bookingRepository.countByStatus(BookingStatus.CONFIRMED));

        stats.put("pendingBookings",
                bookingRepository.countByStatus(BookingStatus.PENDING));

        stats.put("cancelledBookings",
                bookingRepository.countByStatus(BookingStatus.CANCELLED));

        stats.put("totalRevenue", bookingRepository.totalRevenue());

        return stats;
    }
}
