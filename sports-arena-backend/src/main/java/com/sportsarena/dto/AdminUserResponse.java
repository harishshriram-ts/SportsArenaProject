
package com.sportsarena.dto;

import com.sportsarena.entity.Role;

public record AdminUserResponse(
        Long id,
        String name,
        String email,
        String phone,
        Role role
) {
}
